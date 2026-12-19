import React from "react";
import type { Metadata } from "next";
import { POLICIES, POLICY_SLUGS } from "@/components/storefront/policies-data";
import { PolicyView } from "@/components/storefront/PolicyView";

export function generateStaticParams() {
  return POLICY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug] || POLICIES["bao-hanh"];
  return {
    title: policy.titleVi,
    description: policy.sectionsVi[0]?.body.slice(0, 155),
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PolicyView slug={slug} />;
}
