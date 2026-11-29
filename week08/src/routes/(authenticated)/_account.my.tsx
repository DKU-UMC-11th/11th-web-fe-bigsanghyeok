import { createFileRoute } from "@tanstack/react-router";
import { MyPage } from "../../pages/profile/my-page";
export const Route = createFileRoute("/(authenticated)/_account/my")({
  component: MyPage,
});
