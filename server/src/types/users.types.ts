export interface PublicUser {
  id: string;
  username: string;
  createdAt: Date;
}

// What the client sends in POST /api/users
export interface NewUser {
  username: string;
  password: string;
}

// What the service passes to the queries file after hashing
export interface NewUserWithPasswordHash {
  username: string;
  passwordHash: string;
}
