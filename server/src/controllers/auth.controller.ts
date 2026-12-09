// import {
//   NextFunction,
//   Request,
//   Response,
// } from "express";

// import { AuthService } from "../services/auth.service";

// export class AuthController {
//   /*
//   =====================================
//   Register
//   =====================================
//   */

//   static async register(
//     req: Request,
//     res: Response
//   ) {
//     const {
//       name,
//       email,
//       password,
//     } = req.body;

//     const result =
//       await AuthService.register(
//         name,
//         email,
//         password
//       );

//     return res.status(201).json(result);
//   }

//   /*
//   =====================================
//   Login
//   =====================================
//   */

//   static async login(
//     req: Request,
//     res: Response
//   ) {
//     const {
//       email,
//       password,
//     } = req.body;

//     const result =
//       await AuthService.login(
//         email,
//         password
//       );

//     return res.status(200).json(result);
//   }

//   /*
//   =====================================
//   Current User
//   =====================================
//   */

//   static async me(
//     req: Request,
//     res: Response
//   ) {
//     if (!req.user) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     const result =
//       await AuthService.me(
//         req.user.id
//       );

//     return res.status(200).json(result);
//   }


//   /*
// =====================================
// Register Exporter
// =====================================
// */

// static async registerExporter(
//   req: Request,
//   res: Response
// ) {
//   const {
//     name,
//     email,
//     password,
//     phone,
//   } = req.body;

//   const result =
//     await AuthService.registerExporter(
//       name,
//       email,
//       password,
//       phone
//     );

//   return res.status(201).json(result);
// }

// static async loginExporter(req: Request, res: Response, next: NextFunction) {
//   try {
//     const { email, password } = req.body;

//     const result = await AuthService.loginExporter(email, password);

//     res.status(200).json({
//       success: true,
//       message: "Exporter login successful",
//       data: result,
//     });
//   } catch (error) {
//     next(error);
//   }
// }
// }

import {
  NextFunction,
  Request,
  Response,
} from "express";

import { AuthService } from "../services/auth.service";

export class AuthController {
  /*
  =====================================
  Register
  =====================================
  */

  static async register(req: Request, res: Response) {
    const { name, email, password } = req.body;

    const result = await AuthService.register(name, email, password);

    return res.status(201).json(result);
  }

  /*
  =====================================
  Login
  =====================================
  */

  static async login(req: Request, res: Response) {
    const { email, password } = req.body;

    const result = await AuthService.login(email, password);

    return res.status(200).json(result);
  }

  /*
  =====================================
  Current User
  =====================================
  */

  static async me(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result = await AuthService.me(req.user.id);

    return res.status(200).json(result);
  }

  /*
  =====================================
  Register Exporter
  Existing endpoint retained.
  =====================================
  */

  static async registerExporter(req: Request, res: Response) {
    const { name, email, password, phone } = req.body;

    const result = await AuthService.registerExporter(
      name,
      email,
      password,
      phone
    );

    return res.status(201).json(result);
  }

  /*
  =====================================
  Register Agent
  Public registration; role is fixed in service.
  =====================================
  */

  static async registerAgent(req: Request, res: Response) {
    const { name, email, password, phone } = req.body ?? {};

    const result = await AuthService.registerAgent(
      name,
      email,
      password,
      phone
    );

    return res.status(201).json(result);
  }

  static async loginExporter(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { email, password } = req.body;

      const result = await AuthService.loginExporter(email, password);

      return res.status(200).json({
        success: true,
        message: "Exporter login successful",
        data: result,
      });
    } catch (error) {
      return next(error);
    }
  }

  static async loginAgent(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { email, password } = req.body ?? {};

      const result = await AuthService.loginAgent(email, password);

      return res.status(200).json({
        success: true,
        message: "Agent login successful",
        data: result,
      });
    } catch (error) {
      return next(error);
    }
  }
}
