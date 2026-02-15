/**
 * Flickr API Types
 *
 * Type definitions for Flickr REST API responses
 * Documentation: https://www.flickr.com/services/api/
 */

/**
 * Flickr User Profile
 */
export interface FlickrUser {
  id: string
  nsid: string
  username: Username
  realname: Username
  location: Username
  description: Description
  photosurl: Username
  profileurl: Username
  mobileurl: Username
  iconserver: string
  iconfarm: number
  path_alias: string
  url: string
}

/**
 * User info with statistics
 */
export interface FlickrUserInfo {
  person: {
    id: string
    nsid: string
    ispro: number
    iconserver: string
    iconfarm: number
    path_alias: string
    username: Username
    realname: Username
    location: Username
    description: Description
    photosurl: Username
    profileurl: Username
    mobileurl: Username
    photos: {
      firstdatetaken: Username
      firstdate: Username
      count: number
    }
    status?: {
      content: string
    }
  }
}

/**
 * Flickr Photo
 */
export interface FlickrPhoto {
  id: string
  owner: string
  secret: string
  server: string
  farm: number
  title: string
  ispublic: number
  isfriend: number
  isfamily: number
  description?: Description
  dateupload: string
  datetaken: string
  datetakengranularity: string
  views?: string
  tags?: string
  machine_tags?: string
  originalsecret?: string
  originalformat?: string
  latitude?: number
  longitude?: number
  accuracy?: number
  context?: number
  place_id?: string
  woeid?: string
  geo_is_public?: number
  geo_is_contact?: number
  geo_is_friend?: number
  geo_is_family?: number
  media?: string
  media_status?: string
  url_o?: string
  height_o?: number
  width_o?: number
  url_l?: string
  height_l?: number
  width_l?: number
  url_c?: string
  height_c?: number
  width_c?: number
  url_z?: string
  height_z?: number
  width_z?: number
  url_n?: string
  height_n?: number
  width_n?: number
  url_m?: string
  height_m?: number
  width_m?: number
  url_s?: string
  height_s?: number
  width_s?: number
  url_q?: string
  height_q?: number
  width_q?: number
  url_t?: string
  height_t?: number
  width_t?: number
  url_sq?: string
  height_sq?: number
  width_sq?: number
}

/**
 * Flickr Photo Info (includes detailed metadata)
 */
export interface FlickrPhotoInfo {
  photo: {
    id: string
    secret: string
    server: string
    farm: number
    dateuploaded: string
    isfavorite: number
    license: string
    safety_level: string
    rotation: number
    originalsecret: string
    originalformat: string
    owner: {
      nsid: string
      username: string
      realname: string
      location: string
      iconserver: string
      iconfarm: number
      path_alias: string
    }
    title: Username
    description: Description
    visibility: {
      ispublic: number
      isfriend: number
      isfamily: number
    }
    dates: {
      posted: Username
      taken: Username
      takengranularity: string
      lastupdate: string
    }
    views: string
    editability: {
      cancomment: number
      canaddmeta: number
    }
    publiceditability: {
      cancomment: number
      canaddmeta: number
    }
    usage: {
      candownload: number
      canblog: number
      canprint: number
      canshare: number
    }
    comments: string
    notes: Note
    people: People
    tags: Tags
    urls: Urls
    media: string
    location?: Location
    geoperms?: {
      ispublic: number
      iscontact: number
      isfriend: number
      isfamily: number
    }
  }
}

/**
 * Photo Context (previous/next photos in photostream)
 */
export interface FlickrPhotoContext {
  count: number
  prevphoto?: FlickrPhotoContextPhoto
  nextphoto?: FlickrPhotoContextPhoto
}

export interface FlickrPhotoContextPhoto {
  id: string
  title: Username
  url: string
}

/**
 * Flickr Exif Data
 */
export interface FlickrExif {
  photo: {
    id: string
    secret: string
    farm: number
    server: string
    camera?: string
    exif: Exif[]
  }
}

/**
 * Flickr Comment
 */
export interface FlickrComment {
  id: string
  author: string
  authorname: string
  iconserver: string
  iconfarm: number
  datecreate: string
  permalink: string
  realname: string
  content?: string
  _content?: string
}

/**
 * Flickr Photo List Response
 */
export interface FlickrPhotoListResponse {
  photos: {
    page: number
    pages: number
    perpage: number
    total: number
    photo: FlickrPhoto[]
  }
}

/**
 * Generic Flickr API Response wrapper
 */
export interface FlickrResponse<T> {
  stat: string
  code?: number
  msg?: string
}

export interface FlickrSuccessResponse<T> extends FlickrResponse<T> {
  stat: 'ok'
}

export interface FlickrErrorResponse extends FlickrResponse<never> {
  stat: 'fail'
  code: number
  msg: string
}

/**
 * Common Flickr field types
 */
export interface Username {
  _content: string
}

export interface Description {
  _content: string
}

export interface Note {
  note: any[]
}

export interface People {
  people?: any[]
  haspeople: number
}

export interface Tags {
  tag: FlickrTag[]
}

export interface FlickrTag {
  id: string
  author: string
  raw: string
  _content: string
  machine_tag: number
}

export interface Urls {
  url: FlickrUrl[]
}

export interface FlickrUrl {
  type: string
  _content: string
}

export interface Location {
  latitude?: number
  longitude?: number
  accuracy?: number
  context?: number
  place_id?: string
  woeid?: string
  locality?: LocationPlace
  county?: LocationPlace
  region?: LocationPlace
  country?: LocationPlace
}

export interface LocationPlace {
  _content: string
  place_id: string
  woeid: string
}

export interface Exif {
  tagspace: string
  tagspaceid: number
  tag: string
  label: string
  raw?: Username
  clean?: Username
}

/**
 * Flickr Album (Photoset)
 */
export interface FlickrPhotoset {
  id: string
  primary: string
  owner: string
  ownername: string
  photo_count: number
  title: Username
  description: Description
  needs_interstitial: number
  visibility_can_see_set: number
  count_views: string
  count_comments: string
  can_comment: number
  date_create: string
  date_update: string
  photos: number
  videos: number
}

/**
 * Flickr Group
 */
export interface FlickrGroup {
  nsid: string
  name: Username
  members: number
  privacy: number
  iconserver: number
  iconfarm: number
}

/**
 * Flickr Favorite
 */
export interface FlickrFavorite {
  photo: FlickrPhoto
  favedate: string
}

/**
 * Common search options
 */
export interface FlickrSearchOptions {
  user_id?: string
  tags?: string
  tag_mode?: 'any' | 'all'
  text?: string
  min_upload_date?: string
  max_upload_date?: string
  min_taken_date?: string
  max_taken_date?: string
  license?: string
  sort?: 'date-posted-asc' | 'date-posted-desc' | 'date-taken-asc' | 'date-taken-desc' | 'interestingness-desc' | 'interestingness-asc' | 'relevance'
  privacy_filter?: 1 | 2 | 3 | 4 | 5
  extras?: string
  per_page?: number
  page?: number
}

/**
 * License types
 */
export enum FlickrLicense {
  AllRightsReserved = 0,
  AttributionNonCommercialShareAlike = 1,
  AttributionNonCommercial = 2,
  AttributionNonCommercialNoDerivs = 3,
  Attribution = 4,
  AttributionShareAlike = 5,
  AttributionNoDerivs = 6,
  NoKnownCopyrightRestrictions = 7,
  USGovernmentWork = 8,
  PublicDomainDedicationCC0 = 9,
  PublicDomainMark = 10
}
