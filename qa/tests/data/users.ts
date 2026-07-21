export const users = {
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