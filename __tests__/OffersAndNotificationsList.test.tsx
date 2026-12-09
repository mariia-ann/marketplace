import OffersAndNotificationsList from "@/src/components/ui/profile/notifications/notificationsList";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

// The first native list render can exceed Jest's default timeout on Windows.
jest.setTimeout(20000);

describe("OffersAndNotificationsList", () => {
  it("renders offers tab by default", async () => {
    const { getByText } = await render(<OffersAndNotificationsList />);

    expect(getByText("MyBeauty")).toBeTruthy();
    expect(getByText(/плаття/i)).toBeTruthy();
  });

  it("switches to notifications tab when tapped", async () => {
    const { getByText } = await render(<OffersAndNotificationsList />);

    await fireEvent.press(getByText("Сповіщення"));

    expect(getByText("До -50% на преміумаксесуари")).toBeTruthy();
  });
});
