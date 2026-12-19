import type { Metadata } from "next";
import WritingList from "@/components/WritingList";
import { getWritingPosts } from "@/lib/strapi";

export const metadata: Metadata = {
  title: "Writing | NEHA",
  description:
    "Notes and articles by Neha Mayacharya on AI experience, XR, and product design. Each opens at its original publication.",
};

export default async function BlogPage() {
  const posts = await getWritingPosts();

  return <WritingList posts={posts} />;
}
