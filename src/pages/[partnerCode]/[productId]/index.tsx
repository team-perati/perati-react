import React, { useEffect, useState } from "react";
import type { InferGetServerSidePropsType, GetServerSideProps } from "next";
import Head from "next/head";

type Repo = {
  name: string;
  stargazers_count: number;
};

export const getServerSideProps = (async (context) => {
  // Fetch data from external API
  const { params } = context;
  const resp = await fetch(
    `https://getproductinformation-azkdhzpsoa-uc.a.run.app`,
    {
      body: new URLSearchParams({
        productId: (params?.productId as string) || "",
      }),
      method: "POST",
    }
  );
  // eslint-disable-next-line no-console
  const repo = await resp.json();
  //   console.log(repo);
  // Pass data to the page via props
  return { props: { repo, productId: (params?.productId as string) || "" } };
}) satisfies GetServerSideProps<{ repo: any }>;

function Index({
  repo,
  productId,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const [DynamicComponent, setDynamicComponent] = useState<any>(null);
  console.log(repo);

  const loadDynamicComponent = async () => {
    // Dynamic import - loading the component asynchronously
    const dynamicComponent = await import("../../../components/ProductPage");
    setDynamicComponent(() => dynamicComponent.default);
  };
  useEffect(() => {
    loadDynamicComponent();
  }, []);
  return (
    <div>
      <Head>
        <title>{repo.vendorData.name}</title>
        <link rel="icon" href={repo.coverImage} />
        <meta name="description" content={repo.title} />
        <link rel="apple-touch-icon" href={repo.coverImage} />

        {/* <meta property="og:url" content={window.location.href} /> */}
        <meta property="og:title" content={repo.vendorData.name} />
        <meta property="og:description" content={repo.title} />
        <meta property="og:image" content={repo.coverImage} />

        {/* <meta property="twitter:url" content={window.location.href} /> */}
        <meta property="twitter:title" content={repo.vendorData.name} />
        <meta property="twitter:description" content={repo.title} />
        <meta property="twitter:image" content={repo.coverImage} />
      </Head>
      {DynamicComponent && (
        <DynamicComponent data={repo} productId={productId} />
      )}
    </div>
  );
}

export default Index;
