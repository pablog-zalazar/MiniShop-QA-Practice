import { Locator } from "@playwright/test";

export async function isFieldValid(locator: Locator): Promise<boolean> {
    return locator.evaluate(
        (input: HTMLInputElement) => input.checkValidity()
    );
}

export async function getValidationMessage(locator: Locator): Promise<string> {
    return locator.evaluate(
        (input: HTMLInputElement) => input.validationMessage
    );
}

export async function hasInvalidEmailFormat(locator: Locator): Promise<boolean> {
    return locator.evaluate(
        (input: HTMLInputElement) =>
            input.validity.typeMismatch
    );
}