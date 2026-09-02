import React, { useEffect } from 'react';

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'product' | 'profile';
  structuredData?: Record<string, any>;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  canonicalUrl,
  ogImage,
  ogType = 'website',
  structuredData,
}) => {
  useEffect(() => {
    // 1. Update Title
    const baseTitle = 'Aqua Hobbyists Kudla';
    document.title = title ? `${title} | ${baseTitle}` : `${baseTitle} — Free Local Aquarium Marketplace in Dakshina Kannada & Udupi`;

    // 2. Update Meta Description
    const defaultDesc =
      'Connect with verified ornamental fish breeders and hobbyists across Mangalore, Udupi, and Coastal Karnataka.';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description || defaultDesc);
    }

    // 3. Update Canonical Link
    const defaultUrl = 'https://aquakudla.in/';
    const linkCanonical = document.querySelector('link[rel="canonical"]');
    if (linkCanonical) {
      linkCanonical.setAttribute('href', canonicalUrl || defaultUrl);
    }

    // 4. Update Open Graph Meta
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title || baseTitle);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description || defaultDesc);

    if (ogImage) {
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg) ogImg.setAttribute('content', ogImage);
    }

    const ogTypeTag = document.querySelector('meta[property="og:type"]');
    if (ogTypeTag) ogTypeTag.setAttribute('content', ogType);

    // 5. Injected Schema.org JSON-LD structured data
    let scriptTag = document.getElementById('ahh-structured-data') as HTMLScriptElement | null;
    if (structuredData) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'ahh-structured-data';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.text = JSON.stringify(structuredData);
    } else if (scriptTag) {
      scriptTag.remove();
    }

    return () => {
      // Clean up structured data on unmount
      const tag = document.getElementById('ahh-structured-data');
      if (tag) tag.remove();
    };
  }, [title, description, canonicalUrl, ogImage, ogType, structuredData]);

  return null;
};
