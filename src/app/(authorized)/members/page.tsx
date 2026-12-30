"use client";

import { VerifyUsersView } from "@/components/members/pages/verifiy-users-view";
import { ViewUsersView } from "@/components/members/pages/view-all-users-view";
import { ViewVolunteersView } from "@/components/members/pages/view-volunteers-view";
import {
  PageLayout,
  PageLayoutContent,
  PageLayoutHeader,
  PageLayoutHeaderContent,
  PageLayoutHeaderTitle,
} from "@/components/page-layout";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { clientApi } from "@/trpc/client";
import { parseAsStringEnum, useQueryState } from "nuqs";

enum MembersTabs {
  volunteers = "volunteers",
  users = "users",
  verification = "verification",
}

export default function MembersPage() {
  const [activeTab, setActiveTab] = useQueryState(
    "active",
    parseAsStringEnum<MembersTabs>(Object.values(MembersTabs))
      .withDefault(MembersTabs.volunteers)
      .withOptions({ clearOnDefault: false }),
  );

  const { data: verificationCount } =
    clientApi.user.verificationCount.useQuery();
  const verificationLoaded = verificationCount != undefined;

  return (
    <>
      <PageLayout className="overflow-hidden">
        <Tabs
          className="min-h-0 flex-1"
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as MembersTabs)}
        >
          <PageLayoutHeader border="never">
            <PageLayoutHeaderContent>
              <PageLayoutHeaderTitle>Member Management</PageLayoutHeaderTitle>
            </PageLayoutHeaderContent>
          </PageLayoutHeader>
          <PageLayoutContent className="w-full px-(--page-gutter) grid grid-rows-[auto_1fr] overflow-hidden">
            <TabsList className="grid grid-cols-3 sm:w-1/2 mb-7 min-w-fit">
              <TabsTrigger value={MembersTabs.volunteers}>
                Volunteers
              </TabsTrigger>
              <TabsTrigger value={MembersTabs.users}>All Users</TabsTrigger>
              <TabsTrigger value={MembersTabs.verification}>
                <span className="not-sm:hidden">Pending Verification</span>
                <span className="sm:hidden">Pending</span>
                <Badge
                  variant="notification"
                  style={{
                    display:
                      verificationLoaded && verificationCount > 0
                        ? "block"
                        : "none",
                  }}
                >
                  {verificationCount}
                </Badge>
              </TabsTrigger>
            </TabsList>
            <TabsContent
              keepMounted
              value={MembersTabs.volunteers}
              className="min-h-0"
            >
              <ViewVolunteersView />
            </TabsContent>
            <TabsContent
              keepMounted
              value={MembersTabs.users}
              className="min-h-0"
            >
              <ViewUsersView />
            </TabsContent>
            <TabsContent
              keepMounted
              value={MembersTabs.verification}
              className="min-h-0"
            >
              <VerifyUsersView />
            </TabsContent>
          </PageLayoutContent>
        </Tabs>
      </PageLayout>
    </>
  );
}
