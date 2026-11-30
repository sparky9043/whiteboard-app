export class HttpError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
  }
}

// 400: the request itself is invalid (bad body, malformed JSON)
export class BadRequestError extends HttpError {
  constructor(message = "Bad request") {
    super(message, 400);
  }
}

// 401: not logged in, or the token is missing/invalid/expired
export class UnauthorizedError extends HttpError {
  constructor(message = "Authentication required") {
    super(message, 401);
  }
}

// 403: logged in, but not allowed to do this
export class ForbiddenError extends HttpError {
  constructor(message = "You do not have permission to do this") {
    super(message, 403);
  }
}

// 404: the thing being asked for doesn't exist
export class NotFoundError extends HttpError {
  constructor(message = "Resource not found") {
    super(message, 404);
  }
}

// 409: conflicts with existing data (e.g. username already taken)
export class ConflictError extends HttpError {
  constructor(message = "Resource already exists") {
    super(message, 409);
  }
}
