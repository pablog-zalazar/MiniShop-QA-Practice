
import { registerUserData } from "tests/data/users";
import { registerUser } from "tests/types/user";

export function createUser(overrides: Partial<registerUser> = {}): registerUser {
    return {
        ...registerUserData.valid,
        ...overrides,
    };
}