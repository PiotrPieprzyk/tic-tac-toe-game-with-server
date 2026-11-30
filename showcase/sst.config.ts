/// <reference path="./.sst/platform/config.d.ts" />

// The case page is a static site: `pnpm build` writes out/, StaticSite uploads it to a private S3
// bucket behind its own CloudFront distribution. It's a separate stack from the game's Terraform
// (aws/infra) and shares nothing with it, so it stays up while the game is paused.
//
// Custom domain: set SHOWCASE_DOMAIN (case.ttt.piotrpieprzyk.com). The DNS record goes into the
// existing Cloudflare zone, so CLOUDFLARE_API_TOKEN (Zone → DNS → Edit) and
// CLOUDFLARE_DEFAULT_ACCOUNT_ID must be set too. Without SHOWCASE_DOMAIN the site is served on its
// *.cloudfront.net URL.
//
// AWS credentials: AWS_PROFILE if set, otherwise the default credential chain.
export default $config({
  app(input) {
    return {
      name: "ttt-showcase",
      home: "aws",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: input?.stage === "production",
      providers: {
        aws: {
          region: "eu-central-1",
          ...(process.env.AWS_PROFILE && !process.env.GITHUB_ACTIONS && { profile: process.env.AWS_PROFILE }),
        },
        ...(process.env.SHOWCASE_DOMAIN && { cloudflare: "6.15.0" }),
      },
    };
  },
  async run() {
    const domain = process.env.SHOWCASE_DOMAIN;
    const site = new sst.aws.StaticSite("Showcase", {
      build: { command: "pnpm build", output: "out" },
      environment: {
        // Card links to source files. The repository is public, so links are on by default.
        ...(process.env.NEXT_PUBLIC_REPO_URL !== undefined && { NEXT_PUBLIC_REPO_URL: process.env.NEXT_PUBLIC_REPO_URL }),
        // Absolute URLs in the link-preview tags (og:image needs one). Defaults to the custom domain.
        NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? (domain ? `https://${domain}` : ""),
        // Cookieless PostHog (EU). Analytics stay off while it is unset.
        NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "",
      },
      assets: {
        // SST's defaults, plus the link-preview image: Next exports it as `opengraph-image` with no
        // extension, so SST can't guess its type. The last entry wins.
        fileOptions: [
          { files: "**", cacheControl: "max-age=31536000,public,immutable" },
          { files: "**/*.html", cacheControl: "max-age=0,no-cache,no-store,must-revalidate" },
          { files: "opengraph-image", contentType: "image/png", cacheControl: "max-age=3600,public" },
        ],
      },
      ...(domain && { domain: { name: domain, dns: sst.cloudflare.dns() } }),
    });
    return { url: site.url };
  },
});
