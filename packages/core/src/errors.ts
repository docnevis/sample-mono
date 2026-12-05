/** Base class of every error the board raises; `status` is the HTTP status it maps to. */
export class PinboardError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** No card has the given id (404). */
export class CardNotFoundError extends PinboardError {
  constructor(id: string) {
    super(`no card with id ${id}`, 404);
  }
}

/** A field of a request is not valid (422); `field` names it. */
export class ValidationError extends PinboardError {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(`${field}: ${message}`, 422);
  }
}

/** A move the board does not allow, such as into a full column (409). */
export class InvalidMoveError extends PinboardError {
  constructor(message: string) {
    super(message, 409);
  }
}
