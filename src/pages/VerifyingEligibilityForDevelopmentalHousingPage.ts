import { expect, Page } from "@playwright/test";
import { VerifyingEligibilityForHevelopmentalHousingObjects } from '@objects/VerifyingEligibilityForDevelopmentalHousingObjects';

export class VerifyingEligibilityForDevelopmentalHousingPage {
    page: Page;
    readonly objects: VerifyingEligibilityForHevelopmentalHousingObjects;

    constructor(page: Page) {
        this.page = page;
        this.objects = new VerifyingEligibilityForHevelopmentalHousingObjects(page);
    }

    async clickDevelopmentalHousingEligibilityLink() {
        const eligibilityLink = this.objects.developmentalHousingEligibilityLink;
        await expect(eligibilityLink).toBeVisible({ timeout: 90000 });
        await eligibilityLink.click();
    }

    async clickCheckStatusButton() {
        const checkStatusButton = this.objects.checkStatusButton;
        await expect(checkStatusButton).toBeVisible({ timeout: 90000 });
        await checkStatusButton.click();
    }

    async fillNationalIdInputfield(value: string | number) {
        const nationalIdInputfield = this.objects.nationalIdInputfield;
        await expect(nationalIdInputfield).toBeVisible({ timeout: 90000 });
        await nationalIdInputfield.fill(String(value));
    }

    async verifyWrongNationalIdMessageIsVisible() {
        const message = this.objects.WrongNationalIdMessage;
        await expect(message).toBeVisible({ timeout: 90000 });
    }

    async verifyWrongIdMessageIsVisible() {
        const message = this.objects.WrongIdMessage;
        await expect(message).toBeVisible({ timeout: 90000 });
    }
}