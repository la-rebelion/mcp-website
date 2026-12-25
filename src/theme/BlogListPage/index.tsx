import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { PageMetadata, HtmlClassNameProvider, ThemeClassNames } from '@docusaurus/theme-common';
import BlogLayout from '@theme/BlogLayout';
import Layout from '@theme/Layout';
import BlogListPaginator from '@theme/BlogListPaginator';
import SearchMetadata from '@theme/SearchMetadata';
import BlogPostItems from '@theme/BlogPostItems';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import type { Props } from '@theme/BlogListPage';
import Homepage from '@site/src/components/Homepage';

export default function BlogListPage(props: Props): ReactNode {
  const { metadata, items, sidebar } = props;
  const { siteConfig } = useDocusaurusContext();
  // Use pagination metadata so the landing page also works at /es/.
  const isHome = metadata.page === 1;

  return (
    <HtmlClassNameProvider className={clsx(ThemeClassNames.wrapper.blogPages, ThemeClassNames.page.blogListPage)}>
      <PageMetadata
        title={isHome ? 'MCP infrastructure for your APIs' : metadata.blogTitle}
        description={isHome ? siteConfig.tagline : metadata.blogDescription}
      />
      <SearchMetadata tag="blog_posts_list" />
      <BlogListPageStructuredData {...props} />
      {isHome ? (
        <Layout>
          <Homepage items={items.slice(0, 3)} />
        </Layout>
      ) : (
        <BlogLayout sidebar={sidebar}>
          <div className="blog-list-page">
            <header className="margin-bottom--lg"><h1>Engineering insights</h1><p>Articles on MCP, API architecture, and operating AI tools. Page {metadata.page} of {metadata.totalPages}.</p></header>
            <BlogPostItems items={items} />
            <BlogListPaginator metadata={metadata} />
          </div>
        </BlogLayout>
      )}
    </HtmlClassNameProvider>
  );
}
