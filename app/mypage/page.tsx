import { Account, type Params } from "../components/Account";
export const metadata = { robots: { index: false, follow: false } };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return <Account kind="profile" params={await searchParams} />;
}
