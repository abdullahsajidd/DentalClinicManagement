import { AppError } from "./appError.js";

export function notFound(request, response, next) {
  next(
    new AppError(
      404,
      "NOT_FOUND",
      `API route ${request.method} ${request.originalUrl} was not found.`
    )
  );
}
