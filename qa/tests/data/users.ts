import { registerUser } from "tests/types/user";

export const loginUsersData = {
    validation: {
        valid: {
            email: "tester@qa.com",
            password: "Password123"
        },
        invalid: {
            email: "invalid@qa.com",
            password: "Pass123"
        }
    },

    security: {
        lockAttempt: {
            email: "locktester@qa.com",
            password: "Pass123"
        },

        alreadyBlocked: {
            email: "blocked_tester@qa.com",
            password: "Password123"
        }
    },
};

export const registerUserData = {
    valid: {
        name: "Juan Perez",
        email: "juanp10@gmail.com",
        password: "juanpepe10",
        confirmPassword: "juanpepe10"
    }
} satisfies { valid: registerUser };