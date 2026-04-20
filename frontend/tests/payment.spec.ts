import { expect, test } from "@playwright/test"
import { createUser } from "./utils/privateApi"
import { randomEmail, randomPassword } from "./utils/random"
import { logInUser } from "./utils/user"

test("Payment page is accessible and shows correct title", async ({ page }) => {
  await page.goto("/payment")
  await expect(page.getByRole("heading", { name: "Payments" })).toBeVisible()
  await expect(
    page.getByText("Crea y gestiona pagos vinculados a proyectos"),
  ).toBeVisible()
})

test("Add Payment button is visible", async ({ page }) => {
  await page.goto("/payment")
  await expect(page.getByRole("button", { name: "Add Payment" })).toBeVisible()
})

test.describe("Payment empty state", () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test("Shows empty state message when no payments exist", async ({ page }) => {
    const email = randomEmail()
    const password = randomPassword()
    await createUser({ email, password })
    await logInUser(page, email, password)

    await page.goto("/payment")

    await expect(
      page.getByText("Aun no tienes pagos registrados"),
    ).toBeVisible()
    await expect(
      page.getByText("Agrega un pago para comenzar el seguimiento de gastos"),
    ).toBeVisible()
  })
})
