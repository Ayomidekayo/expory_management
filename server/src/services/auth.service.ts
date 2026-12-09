import { prisma } from "../config/prisma";
import bcrypt from "bcrypt";
import { generateToken } from "../lib/jwt";
import { ApiError } from "../utils/ApiError";
import { Permission } from "../generated";

export class AuthService {
  /*
  =====================================
  Register
  =====================================
  */

  static async register(
    name: string,
    email: string,
    password: string
  ) {
    const REGISTRATION_ERROR_MESSAGE =
      "Unable to complete registration with the information provided. Please check your details and try again.";

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ApiError(400, REGISTRATION_ERROR_MESSAGE);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      include: {
        permissions: true,
      },
    });

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    const {
      password: _,
      permissions,
      ...safeUser
    } = user;

    return {
      success: true,
      message: "User registered successfully",
      data: {
        user: {
          ...safeUser,
          permissions: permissions.map((item) => item.permission),
        },
        token,
      },
    };
  }

  /*
  =====================================
  Login
  =====================================
  */

  static async login(email: string, password: string) {
    const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

    const user = await prisma.user.findUnique({
      where: { email },
      include: { permissions: true },
    });

    if (!user || !user.isActive) {
      throw new ApiError(401, INVALID_CREDENTIALS_MESSAGE);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new ApiError(401, INVALID_CREDENTIALS_MESSAGE);
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    const {
      password: _,
      permissions,
      ...safeUser
    } = user;

    return {
      success: true,
      message: "Login successful",
      data: {
        user: {
          ...safeUser,
          permissions: permissions.map((item) => item.permission),
        },
        token,
      },
    };
  }

  /*
  =====================================
  Current User
  =====================================
  */

  static async me(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        permissions: {
          select: { permission: true },
        },
      },
    });

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (!user.isActive) {
      throw new ApiError(403, "Account disabled");
    }

    return {
      success: true,
      data: {
        ...user,
        permissions: user.permissions.map((item) => item.permission),
      },
    };
  }

  /*
  =====================================
  Register Exporter
  Existing implementation retained.
  =====================================
  */

  static async registerExporter(
    name: string,
    email: string,
    password: string,
    phone?: string
  ) {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();
    const normalizedPhone = phone?.trim() || undefined;

    const REGISTRATION_ERROR_MESSAGE =
      "Unable to complete registration with the information provided. Please check your details and try again.";

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new ApiError(400, REGISTRATION_ERROR_MESSAGE);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: normalizedName,
        email: normalizedEmail,
        password: hashedPassword,
        phone: normalizedPhone,
        // Never accept the public user's role.
        role: "EXPORTER",
      },
      include: { permissions: true },
    });

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    const {
      password: _password,
      permissions,
      ...safeUser
    } = user;

    return {
      success: true,
      message: "Exporter account created successfully.",
      data: {
        user: {
          ...safeUser,
          permissions: permissions.map((item) => item.permission),
        },
        token,
      },
    };
  }

  /*
  =====================================
  Register Agent
  Public endpoint. The role and permissions
  are assigned exclusively by the server.
  =====================================
  */

  static async registerAgent(
    name: string,
    email: string,
    password: string,
    phone?: string
  ) {
    const REGISTRATION_ERROR_MESSAGE =
      "Unable to complete registration with the information provided. Please check your details and try again.";

    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedPhone = typeof phone === "string" ? phone.trim() || undefined : undefined;

    if (!normalizedName || normalizedName.length > 120) {
      throw new ApiError(400, "Enter a valid full name (maximum 120 characters).");
    }

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new ApiError(400, "Enter a valid email address.");
    }

    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      throw new ApiError(400, "Password must be between 8 and 128 characters.");
    }

    if (normalizedPhone && normalizedPhone.length > 30) {
      throw new ApiError(400, "Phone number is too long.");
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new ApiError(400, REGISTRATION_ERROR_MESSAGE);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Agents receive only the capabilities required to submit and view
    // their own transit records. Financial and administrative permissions
    // are intentionally excluded.
    const agentPermissions: Permission[] = [
      Permission.VIEW_AGENT_TRANSITS,
      Permission.CREATE_AGENT_TRANSIT,
      Permission.CREATE_AGENT_TRANSIT_ITEM,
      Permission.REQUEST_AGENT_TRANSIT_ITEM_EDIT,
      Permission.VIEW_AGENT_TRANSIT_PAYMENTS,
      Permission.UPLOAD_AGENT_TRANSIT_DOCUMENT,
    ];

    let user;

    try {
      user = await prisma.user.create({
        data: {
          name: normalizedName,
          email: normalizedEmail,
          password: hashedPassword,
          phone: normalizedPhone,
          // Never accept a role from the public request body.
          role: "AGENT",
          permissions: {
            create: agentPermissions.map((permission) => ({ permission })),
          },
        },
        include: {
          permissions: true,
        },
      });
    } catch (error) {
      // Handles a concurrent registration attempt that races the
      // pre-insert email lookup. The database unique constraint remains
      // the final authority for email uniqueness.
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        throw new ApiError(400, REGISTRATION_ERROR_MESSAGE);
      }

      throw error;
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    const {
      password: _password,
      permissions,
      ...safeUser
    } = user;

    return {
      success: true,
      message: "Agent account created successfully.",
      data: {
        user: {
          ...safeUser,
          permissions: permissions.map((item) => item.permission),
        },
        token,
      },
    };
  }

  /*
  =====================================
  Login Exporter
  Existing implementation retained.
  =====================================
  */

  static async loginExporter(email: string, password: string) {
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required.");
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { permissions: true },
    });

    if (!user) {
      throw new ApiError(401, "Invalid email or password.");
    }

    if (user.role !== "EXPORTER") {
      throw new ApiError(401, "Invalid email or password.");
    }

    if (!user.isActive) {
      throw new ApiError(403, "Your account has been disabled.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions.map((item) => item.permission),
      },
    };
  }

  /*
  =====================================
  Login Agent
  Agent-specific login prevents non-agent
  accounts from using the Agent login portal.
  =====================================
  */

  static async loginAgent(email: string, password: string) {
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required.");
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { permissions: true },
    });

    if (!user || user.role !== "AGENT" || !user.isActive) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password.");
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        permissions: user.permissions.map((item) => item.permission),
      },
    };
  }
}
