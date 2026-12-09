export interface DevRegisteredUser {
  id: number | string;
  username: string;
  email: string;
  password: string;
  phoneNumber?: string;
  profile?: string;
}

const globalForAuth = globalThis as typeof globalThis & {
  __devAuthUsers?: Map<string, DevRegisteredUser>;
};

const devAuthUsers: Map<string, DevRegisteredUser> =
  globalForAuth.__devAuthUsers ?? new Map<string, DevRegisteredUser>();

if (!globalForAuth.__devAuthUsers) {
  globalForAuth.__devAuthUsers = devAuthUsers;
}

/** Store a newly registered user in memory so login works after /users/add on DummyJSON. */
export function saveDevUser(user: DevRegisteredUser): void {
  devAuthUsers.set(user.email.toLowerCase(), user);
  devAuthUsers.set(user.username.toLowerCase(), user);
}

/** Look up a user previously registered in this dev server session by email or username. */
export function findDevUser(identifier: string): DevRegisteredUser | undefined {
  return devAuthUsers.get(identifier.toLowerCase());
}
