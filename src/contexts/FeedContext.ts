import * as React from 'react';

import {FeedCard, FiltersConfig, GetPostsType, PostData} from '../models/common';

export interface FeedContextProps {
    posts?: PostData[];
    pinnedPost?: PostData;
    totalCount?: number;
    feedCard?: FeedCard;
    filters?: FiltersConfig;
    getPosts?: GetPostsType;
    pageCountForShowSupportButtons?: number;
    visiblePagesCount?: number;
}

export const FeedContext = React.createContext<FeedContextProps>({} as FeedContextProps);
