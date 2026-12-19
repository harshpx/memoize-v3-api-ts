export enum Role {
  ADMIN = "ADMIN",
  MOD = "MOD",
  USER = "USER",
}

export enum AuthSource {
  EMAIL = "EMAIL",
  GOOGLE = "GOOGLE",
  GITHUB = "GITHUB",
  MICROSOFT = "MICROSOFT",
}

export enum VerificationType {
  VERIFY_EMAIL = "VERIFY_EMAIL",
  RESET_PASSWORD = "RESET_PASSWORD",
}

export enum EventType {
  EVENT = "EVENT",
  BIRTHDAY = "BIRTHDAY",
  MEETING = "MEETING",
  TASK = "TASK",
  OTHER = "OTHER",
}

export enum EventRepeat {
  NONE = "NONE",
  YEARLY = "YEARLY",
  MONTHLY = "MONTHLY",
  WEEKLY = "WEEKLY",
}

export enum ChatType {
  QUESTION = "QUESTION",
  ANSWER = "ANSWER",
}
