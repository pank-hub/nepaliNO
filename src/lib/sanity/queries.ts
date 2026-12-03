// Resolves Read also targets for News and Guide bodies. Guide targets never project an image.
// `documentId` is the containing document, used to reject self-references.
const READ_ALSO_BODY_PROJECTION = `
      _type == "readAlsoCard" => {
        _key,
        "documentId": ^._id,
        "target": target->{
          _id,
          _type,
          title,
          "slug": slug.current,
          language,
          _type == "newsArticle" => {
            publishedAt,
            featuredImage {
              asset,
              alt,
              hotspot,
              crop
            }
          },
          _type == "publicInformationGuide" => {
            status
          }
        }
      }`

export const NEWS_ARTICLES_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    authorName,
    publishedAt,
    isFeatured
  }
`;

export const TRUST_PAGE_QUERY = `
  *[
    _type == "trustPage" &&
    pageKey == $pageKey &&
    language == $language
  ][0] {
    _id,
    pageKey,
    language,
    title,
    description,
    eyebrow,
    sections[] {
      heading,
      paragraphs,
      items
    },
    "items": contactItems[] {
      heading,
      text,
      label,
      href
    },
    safetyHeading,
    safetyText
  }
`;
export const NEWS_ARTICLES_BY_LANGUAGE_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    language == $language &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    authorName,
    publishedAt,
    isFeatured
  }
`;

export const NEWS_ARCHIVE_FEATURED_ARTICLES_BY_LANGUAGE_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    language == $language &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc) [0...9] {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    authorName,
    publishedAt,
    isFeatured
  }
`;

export const NEWS_ARTICLE_COUNT_BY_LANGUAGE_QUERY = `
  count(*[
    _type == "newsArticle" &&
    defined(slug.current) &&
    language == $language &&
    defined(publishedAt) &&
    publishedAt <= now()
  ])
`;

export const NEWS_ARCHIVE_PAGE_BY_LANGUAGE_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    language == $language &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc) [$start...$end] {
    _id,
    title,
    "slug": slug.current,
    summary,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      hotspot,
      crop
    },
    publishedAt
  }
`;

export const FEATURED_NEWS_ARTICLES_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    isFeatured == true &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc) [0...4] {
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    authorName,
    publishedAt
  }
`;

// Shared News projection. Public and preview queries differ only in their filters.
const NEWS_ARTICLE_PROJECTION = `{
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language,
      publishedAt
    },
    summary,
    articleSummary {
      enabled,
      items,
      aiAssisted
    },
    "supportingGuide": select(
      supportingGuide->status == "active" &&
      supportingGuide->language == language &&
      defined(supportingGuide->slug.current) => supportingGuide->{
        _id,
        title,
        "slug": slug.current,
        language,
        summary,
        topic,
        responsibleAgency,
        lastReviewedAt
      }
    ),
    "relatedNews": relatedNews[]->{
      _id,
      title,
      "slug": slug.current,
      language,
      summary,
      newsRegion,
      category,
      publishedAt
    },
    showAiInformationLink,
    "aiInformationAvailable": count(*[
      _type == "aiTransparencyPage" &&
      pageKey == "aiInformation" &&
      language == ^.language
    ]) > 0,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    body[] {
      ...,
      _type == "image" => {
        asset,
        alt,
        caption,
        credit,
        hotspot,
        crop
      },
${READ_ALSO_BODY_PROJECTION}
    },
    authorName,
    authorType,
    publishedAt,
    sourceUrl,
    isFeatured
  }`;

export const NEWS_ARTICLE_BY_SLUG_QUERY = `
  *[
    _type == "newsArticle" &&
    slug.current == $slug &&
    language == $language &&
    defined(publishedAt) &&
    publishedAt <= now()
  ][0] ${NEWS_ARTICLE_PROJECTION}
`;

// Preview-only filters: drafts and scheduled articles are allowed. Used solely by the
// authenticated preview loader with the drafts perspective.
export const NEWS_ARTICLE_PREVIEW_BY_SLUG_QUERY = `
  *[
    _type == "newsArticle" &&
    slug.current == $slug &&
    language == $language
  ][0] ${NEWS_ARTICLE_PROJECTION}
`;

export const NEWS_ARTICLE_PREVIEW_BY_ID_QUERY = `
  *[
    _type == "newsArticle" &&
    _id == $id
  ][0] ${NEWS_ARTICLE_PROJECTION}
`;

export const UPCOMING_EVENTS_BY_LANGUAGE_QUERY = `
  *[
    _type == "communityEvent" &&
    defined(slug.current) &&
    language == $language &&
    defined(startDateTime) &&
    (coalesce(endDateTime, startDateTime) >= now() || count(additionalDates[coalesce(endDateTime, startDateTime) >= now()]) > 0)
  ] | order(startDateTime asc) {
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    eventLanguages,
    otherEventLanguage,
    eventType,
    eventFormat,
    eventStatus,
    isAllDay,
    startDateTime,
    endDateTime,
    additionalDates[defined(startDateTime)] | order(startDateTime asc) {startDateTime, endDateTime},
    venueName,
    address,
    postalCode,
    city,
    mapUrl,
    mapLocation {coordinates, precision, radiusMeters, initialZoom},
    accessibilityInformation,
    transportInformation,
    onlinePlatform,
    onlineUrl,
    organizerName,
    organizerUrl,
    "organizerEmail": select(organizerContactPermission == true => organizerEmail),
    "organizerPhone": select(organizerContactPermission == true => organizerPhone),
    registrationRequirement,
    registrationStatus,
    registrationUrl,
    registrationDeadline,
    isFree,
    priceNok,
    priceDescription,
    intendedAudience,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    sourceUrl,
    lastVerifiedAt,
    editorialReviewer,
    isFeatured
  }
`;

export const PAST_EVENTS_BY_LANGUAGE_QUERY = `
  *[
    _type == "communityEvent" &&
    defined(slug.current) &&
    language == $language &&
    defined(startDateTime) &&
    coalesce(endDateTime, startDateTime) < now() &&
    coalesce(count(additionalDates[coalesce(endDateTime, startDateTime) >= now()]), 0) == 0
  ] | order(coalesce(endDateTime, startDateTime) desc) {
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    eventLanguages,
    otherEventLanguage,
    eventType,
    eventFormat,
    eventStatus,
    isAllDay,
    startDateTime,
    endDateTime,
    additionalDates[defined(startDateTime)] | order(startDateTime asc) {startDateTime, endDateTime},
    venueName,
    address,
    postalCode,
    city,
    mapUrl,
    mapLocation {coordinates, precision, radiusMeters, initialZoom},
    accessibilityInformation,
    transportInformation,
    onlinePlatform,
    onlineUrl,
    organizerName,
    organizerUrl,
    "organizerEmail": select(organizerContactPermission == true => organizerEmail),
    "organizerPhone": select(organizerContactPermission == true => organizerPhone),
    registrationRequirement,
    registrationStatus,
    registrationUrl,
    registrationDeadline,
    isFree,
    priceNok,
    priceDescription,
    intendedAudience,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    sourceUrl,
    lastVerifiedAt,
    editorialReviewer,
    isFeatured
  }
`;

export const HOMEPAGE_EVENTS_BY_LANGUAGE_QUERY = `
  *[
    _type == "communityEvent" &&
    defined(slug.current) &&
    language == $language &&
    defined(startDateTime) &&
    (coalesce(endDateTime, startDateTime) >= now() || count(additionalDates[coalesce(endDateTime, startDateTime) >= now()]) > 0) &&
    eventStatus != "cancelled"
  ] | order(isFeatured desc, startDateTime asc) {
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    eventLanguages,
    otherEventLanguage,
    eventType,
    eventFormat,
    eventStatus,
    isAllDay,
    startDateTime,
    endDateTime,
    additionalDates[defined(startDateTime)] | order(startDateTime asc) {startDateTime, endDateTime},
    venueName,
    address,
    postalCode,
    city,
    mapUrl,
    mapLocation {coordinates, precision, radiusMeters, initialZoom},
    accessibilityInformation,
    transportInformation,
    onlinePlatform,
    onlineUrl,
    organizerName,
    organizerUrl,
    "organizerEmail": select(organizerContactPermission == true => organizerEmail),
    "organizerPhone": select(organizerContactPermission == true => organizerPhone),
    registrationRequirement,
    registrationStatus,
    registrationUrl,
    registrationDeadline,
    isFree,
    priceNok,
    priceDescription,
    intendedAudience,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    sourceUrl,
    lastVerifiedAt,
    editorialReviewer,
    isFeatured
  }
`;

export const EVENT_BY_SLUG_QUERY = `
  *[
    _type == "communityEvent" &&
    slug.current == $slug &&
    language == $language
  ][0] {
    _id,
    _type,
    travelHelpEnabled,
    "travelLocation": mapLocation {precision, "hasRadius": defined(radiusMeters), coordinates {lat, lng}},
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    eventLanguages,
    otherEventLanguage,
    eventType,
    eventFormat,
    eventStatus,
    isAllDay,
    startDateTime,
    endDateTime,
    additionalDates[defined(startDateTime)] | order(startDateTime asc) {startDateTime, endDateTime},
    venueName,
    address,
    postalCode,
    city,
    mapUrl,
    mapLocation {coordinates, precision, radiusMeters, initialZoom},
    mapPresentation {..., editorialPath {...}},
    accessibilityInformation,
    transportInformation,
    onlinePlatform,
    onlineUrl,
    organizerName,
    organizerUrl,
    "organizerEmail": select(organizerContactPermission == true => organizerEmail),
    "organizerPhone": select(organizerContactPermission == true => organizerPhone),
    registrationRequirement,
    registrationStatus,
    registrationUrl,
    registrationDeadline,
    isFree,
    priceNok,
    priceDescription,
    intendedAudience,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    sourceUrl,
    lastVerifiedAt,
    editorialReviewer,
    isFeatured,
    description[] {
      ...,
      _type == "image" => {
        asset,
        alt,
        caption,
        credit,
        hotspot,
        crop
      }
    }
  }
`;

export const ACTIVE_DIRECTORY_LISTINGS_BY_LANGUAGE_QUERY = `
  *[
    _type == "directoryListing" &&
    defined(slug.current) &&
    language == $language &&
    listingStatus == "active" &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(isFeatured desc, lastVerifiedAt desc, name asc) {
    _id,
    name,
    "slug": slug.current,
    language,
    listingType,
    otherListingType,
    primaryCategory,
    otherCategory,
    communityConnections,
    connectionExplanation,
    serviceLanguages,
    otherServiceLanguages,
    summary,
    organizationNumber,
    website,
    publicEmail,
    publicPhone,
    publicContactRole,
    presenceType,
    country,
    county,
    municipality,
    city,
    streetAddress,
    postalCode,
    mapUrl,
    mapLocation {coordinates, precision, radiusMeters, initialZoom},
    coverageModes,
    serviceCounties,
    serviceMunicipalities,
    otherCoverage,
    logo {
      asset,
      alt,
      hotspot,
      crop
    },
    coverImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    verificationScopes,
    isVerified,
    lastVerifiedAt,
    nextReviewAt,
    editorialReviewer,
    isFeatured,
    publishedAt
  }
`;

export const HOMEPAGE_DIRECTORY_LISTINGS_BY_LANGUAGE_QUERY = `
  *[
    _type == "directoryListing" &&
    defined(slug.current) &&
    language == $language &&
    listingStatus == "active" &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(isFeatured desc, lastVerifiedAt desc, name asc) [0...3] {
    _id,
    name,
    "slug": slug.current,
    language,
    listingType,
    otherListingType,
    primaryCategory,
    otherCategory,
    communityConnections,
    connectionExplanation,
    serviceLanguages,
    otherServiceLanguages,
    summary,
    website,
    presenceType,
    county,
    municipality,
    city,
    coverageModes,
    serviceCounties,
    serviceMunicipalities,
    otherCoverage,
    logo {
      asset,
      alt,
      hotspot,
      crop
    },
    coverImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    verificationScopes,
    isVerified,
    lastVerifiedAt,
    isFeatured
  }
`;

export const DIRECTORY_LISTING_BY_SLUG_QUERY = `
  *[
    _type == "directoryListing" &&
    slug.current == $slug &&
    language == $language &&
    listingStatus in ["active", "temporarily-closed", "permanently-closed"] &&
    defined(publishedAt) &&
    publishedAt <= now()
  ][0] {
    _id,
    _type,
    travelHelpEnabled,
    "travelLocation": mapLocation {precision, "hasRadius": defined(radiusMeters), coordinates {lat, lng}},
    name,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      name,
      "slug": slug.current,
      language,
      listingStatus,
      publishedAt
    },
    listingType,
    otherListingType,
    primaryCategory,
    otherCategory,
    communityConnections,
    connectionExplanation,
    serviceLanguages,
    otherServiceLanguages,
    summary,
    description,
    organizationNumber,
    website,
    publicEmail,
    publicPhone,
    publicContactRole,
    presenceType,
    country,
    county,
    municipality,
    city,
    streetAddress,
    postalCode,
    mapUrl,
    mapLocation {coordinates, precision, radiusMeters, initialZoom},
    mapPresentation {..., editorialPath {...}},
    coverageModes,
    serviceCounties,
    serviceMunicipalities,
    otherCoverage,
    logo {
      asset,
      alt,
      hotspot,
      crop
    },
    coverImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    facebookUrl,
    instagramUrl,
    linkedInUrl,
    verificationScopes,
    isVerified,
    lastVerifiedAt,
    nextReviewAt,
    editorialReviewer,
    listingStatus,
    statusExplanation,
    statusEffectiveAt,
    isFeatured,
    publishedAt
  }
`;

export const ACTIVE_PUBLIC_INFORMATION_GUIDES_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    defined(slug.current) &&
    language == $language &&
    status == "active"
  ] | order(isUrgent desc, isFeatured desc, publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    summary,
    searchKeywords,
    topic,
    intendedAudience,
    responsibleAgency,
    officialSourceUrl,
    publishedAt,
    lastReviewedAt,
    nextReviewAt,
    isFeatured,
    isUrgent
  }
`;

export const FEATURED_PUBLIC_INFORMATION_GUIDES_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    defined(slug.current) &&
    language == $language &&
    status == "active" &&
    isFeatured == true
  ] | order(isUrgent desc, publishedAt desc) [0...6] {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    topic,
    responsibleAgency,
    lastReviewedAt,
    isUrgent
  }
`;

export const URGENT_PUBLIC_INFORMATION_GUIDES_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    defined(slug.current) &&
    language == $language &&
    status == "active" &&
    isUrgent == true
  ] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    topic,
    responsibleAgency,
    officialSourceUrl,
    lastReviewedAt,
    nextReviewAt
  }
`;

// Shared Guide projection. Public and preview queries differ only in their filters.
const PUBLIC_INFORMATION_GUIDE_PROJECTION = `{
    _id,
    status,
    title,
    "slug": slug.current,
    language,
    translation-> {
      _id,
      title,
      "slug": slug.current,
      language,
      status
    },
    summary,
    articleSummary {
      enabled,
      items,
      aiAssisted
    },
    showAiInformationLink,
    "aiInformationAvailable": count(*[
      _type == "aiTransparencyPage" &&
      pageKey == "aiInformation" &&
      language == ^.language
    ]) > 0,
    socialImage {
      asset,
      hotspot,
      crop
    },
    topic,
    intendedAudience,
    body[] {
      ...,
      _type == "image" => {
        asset,
        alt,
        caption,
        credit,
        hotspot,
        crop
      },
${READ_ALSO_BODY_PROJECTION}
    },
    "relatedGuides": relatedGuides[
      @->status == "active" &&
      @->language == ^.language &&
      defined(@->slug.current)
    ]-> {
      _id,
      title,
      "slug": slug.current,
      language
    },
    responsibleAgency,
    officialSourceUrl,
    additionalOfficialLinks[] {
      label,
      url
    },
    importantTerms[] {
      ...select(
        _type == "reusableNorwegianTerm" => @->{
          term,
          pronunciation,
          explanation
        },
        {
          term,
          explanation
        }
      )
    },
    editorialReviewer,
    publishedAt,
    lastReviewedAt,
    nextReviewAt,
    isFeatured,
    isUrgent,
    fundingAcknowledgement
  }`;

export const PUBLIC_INFORMATION_GUIDE_BY_SLUG_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    slug.current == $slug &&
    language == $language &&
    status == "active"
  ][0] ${PUBLIC_INFORMATION_GUIDE_PROJECTION}
`;

// Preview-only filters: any status is allowed. Used solely by the authenticated preview loader.
export const PUBLIC_INFORMATION_GUIDE_PREVIEW_BY_SLUG_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    slug.current == $slug &&
    language == $language
  ][0] ${PUBLIC_INFORMATION_GUIDE_PROJECTION}
`;

export const PUBLIC_INFORMATION_GUIDE_PREVIEW_BY_ID_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    _id == $id
  ][0] ${PUBLIC_INFORMATION_GUIDE_PROJECTION}
`;

// Published-perspective existence checks used by preview to decide whether a real public URL exists.
export const NEWS_PUBLIC_ROUTE_EXISTS_QUERY = `
  count(*[
    _type == "newsArticle" &&
    slug.current == $slug &&
    language == $language &&
    defined(publishedAt) &&
    publishedAt <= now()
  ]) > 0
`;

export const GUIDE_PUBLIC_ROUTE_EXISTS_QUERY = `
  count(*[
    _type == "publicInformationGuide" &&
    slug.current == $slug &&
    language == $language &&
    status == "active"
  ]) > 0
`;

export const OVERDUE_PUBLIC_INFORMATION_GUIDES_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    status in ["active", "needs-review"] &&
    defined(nextReviewAt) &&
    nextReviewAt < string::split(now(), "T")[0]
  ] | order(nextReviewAt asc) {
    _id,
    title,
    "slug": slug.current,
    language,
    topic,
    responsibleAgency,
    editorialReviewer,
    lastReviewedAt,
    nextReviewAt,
    status
  }
`;

export const IMPORTANT_NOW_NEWS_BY_LANGUAGE_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    language == $language &&
    isImportantNow == true &&
    defined(publishedAt) &&
    publishedAt <= now() &&
    defined(importantUntil) &&
    importantUntil > now()
  ] | order(publishedAt desc) [0] {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    newsRegion,
    category,
    publishedAt,
    importantUntil,
    sourceUrl
  }
`;

export const HOMEPAGE_FEATURED_NEWS_BY_LANGUAGE_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    language == $language &&
    isFeatured == true &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc) [0] {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    authorName,
    publishedAt
  }
`;

export const HOMEPAGE_LATEST_NEWS_BY_LANGUAGE_QUERY = `
  *[
    _type == "newsArticle" &&
    defined(slug.current) &&
    language == $language &&
    defined(publishedAt) &&
    publishedAt <= now() &&
    (!defined($excludeId) || _id != $excludeId)
  ] | order(publishedAt desc) [0...6] {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    newsRegion,
    category,
    featuredImage {
      asset,
      alt,
      caption,
      credit,
      hotspot,
      crop
    },
    authorName,
    publishedAt
  }
`;

export const RECENT_NEWS_FOR_GUIDE_QUERY = `
  *[
    _type == "newsArticle" &&
    supportingGuide._ref == $guideId &&
    language == $language &&
    defined(slug.current) &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc) [0...3] {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    newsRegion,
    category,
    publishedAt
  }
`;

export const NEWS_ARCHIVE_USEFUL_GUIDES_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    defined(slug.current) &&
    language == $language &&
    status == "active"
  ] | order(isFeatured desc, lastReviewedAt desc, publishedAt desc) [0...3] {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    topic,
    responsibleAgency,
    lastReviewedAt,
    isFeatured,
    isUrgent
  }
`;

export const PUBLIC_INFORMATION_TOPICS_BY_LANGUAGE_QUERY = `
  *[
    _type == "publicInformationTopic" &&
    language == $language &&
    isActive == true &&
    defined(slug.current)
  ] | order(displayOrder asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    language,
    topicKey,
    summary,
    displayOrder,
    iconKey,
    seoDescription,
    "guideCount": count(*[
      _type == "publicInformationGuide" &&
      language == ^.language &&
      topic == ^.topicKey &&
      status == "active" &&
      defined(slug.current)
    ])
  }
`;

export const PUBLIC_INFORMATION_TOPIC_BY_SLUG_QUERY = `
  *[
    _type == "publicInformationTopic" &&
    language == $language &&
    slug.current == $slug &&
    isActive == true
  ][0] {
    _id,
    title,
    "slug": slug.current,
    language,
    topicKey,
    summary,
    introduction,
    displayOrder,
    iconKey,
    seoDescription,
    "translation": translation-> {
      _id,
      title,
      "slug": slug.current,
      language,
      isActive
    },
    "featuredGuides": featuredGuides[]-> {
      _id,
      title,
      "slug": slug.current,
      language,
      summary,
      topic,
      responsibleAgency,
      lastReviewedAt,
      nextReviewAt,
      status,
      isFeatured,
      isUrgent
    }
  }
`;

export const HOMEPAGE_RECENT_GUIDES_BY_LANGUAGE_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    defined(slug.current) &&
    language == $language &&
    status == "active"
  ] | order(coalesce(publishedAt, lastReviewedAt) desc, _updatedAt desc)[0...6] {
    _id,
    title,
    "slug": slug.current,
    topic,
    responsibleAgency,
    publishedAt,
    lastReviewedAt
  }
`;

export const PUBLIC_INFORMATION_GUIDES_BY_TOPIC_QUERY = `
  *[
    _type == "publicInformationGuide" &&
    language == $language &&
    topic == $topicKey &&
    status == "active" &&
    defined(slug.current)
  ] | order(isFeatured desc, isUrgent desc, lastReviewedAt desc, publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    language,
    summary,
    topic,
    intendedAudience,
    editorialPriority,
    responsibleAgency,
    publishedAt,
    lastReviewedAt,
    nextReviewAt,
    isFeatured,
    isUrgent
  }
`;

export const AI_TRANSPARENCY_PAGE_QUERY = `
{
  "page": *[
    _type == "aiTransparencyPage" &&
    pageKey == $pageKey &&
    language == $language
  ][0] {
    _id,
    pageKey,
    language,
    title,
    summary,
    body[] {
      _type,
      _key,
      style,
      listItem,
      level,
      children,
      markDefs
    },
    seoTitle,
    seoDescription,
    lastReviewedAt
  },
  "availablePages": array::unique(*[
    _type == "aiTransparencyPage" &&
    language == $language
  ].pageKey),
  "alternateAvailable": count(*[
    _type == "aiTransparencyPage" &&
    pageKey == $pageKey &&
    language == $alternateLanguage
  ]) > 0
}
`;
