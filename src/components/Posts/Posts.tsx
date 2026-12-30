import * as React from 'react';

import {CardLayoutBlock} from '@gravity-ui/page-constructor';
import {Button} from '@gravity-ui/uikit';

import {Keyset, i18n} from '../../i18n';
import {
    FeedCard,
    PostCardSize,
    PostCardTitleHeadingLevel,
    PostData,
    Query,
} from '../../models/common';
import {block} from '../../utils/cn';
import {Paginator} from '../Paginator/Paginator';
import {PostCard} from '../PostCard/PostCard';
import {PostsEmpty} from '../PostsEmpty/PostsEmpty';

import './Posts.scss';

const b = block('posts');

type PostCardProps = {
    containerId: string;
    currentPage: number;
    isShowMoreVisible: boolean;
    errorShowMore: boolean;
    postCountOnPage: number;
    perPageInQuery: number;
    isFetching: boolean;
    handleShowMore: (
        value?: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
    ) => Promise<void> | void;
    handlePageChange: (value: number) => Promise<void> | void;
    postsOnPage?: PostData[];
    pinnedPostOnPage?: PostData;
    feedCard?: FeedCard;
    pageCountForShowSupportButtons?: number;
    visiblePagesCount?: number;
    queryParams: Query;
};

const renderCards = (posts: PostData[], pinnedPost?: PostData, feedCard?: FeedCard) => {
    const headingLevel = pinnedPost ? PostCardTitleHeadingLevel.H3 : PostCardTitleHeadingLevel.H2;
    const cards = posts.map((post) => (
        <PostCard key={post.id} post={post} showTag titleHeadingLevel={headingLevel} />
    ));

    if (!feedCard) {
        return cards;
    }

    const {position, content} = feedCard;
    if (Number.isInteger(position) && position >= 1 && position <= cards.length + 1) {
        cards.splice(position - 1, 0, <React.Fragment key="feed-card">{content}</React.Fragment>);
    }

    return cards;
};

export const Posts = ({
    containerId,
    pinnedPostOnPage,
    feedCard,
    currentPage,
    postsOnPage,
    isShowMoreVisible,
    errorShowMore,
    postCountOnPage,
    perPageInQuery,
    isFetching,
    handleShowMore,
    handlePageChange,
    pageCountForShowSupportButtons,
    visiblePagesCount,
    queryParams,
}: PostCardProps) => (
    <div className={b()}>
        {isFetching && <div className={b('loaderContainer')} />}
        <div id={containerId} className={b('cards-container', {isLoading: isFetching})}>
            {pinnedPostOnPage && currentPage === 1 && (
                <div className={b('pinned-container')}>
                    <PostCard
                        post={pinnedPostOnPage}
                        size={PostCardSize.MEDIUM}
                        fullWidth
                        showTag
                        titleHeadingLevel={PostCardTitleHeadingLevel.H2}
                    />
                </div>
            )}
            {postsOnPage?.length || feedCard ? (
                <CardLayoutBlock
                    title={''}
                    colSizes={{
                        all: 12,
                        lg: 4,
                        md: 6,
                    }}
                >
                    {renderCards(postsOnPage || [], pinnedPostOnPage, feedCard)}
                </CardLayoutBlock>
            ) : (
                <PostsEmpty />
            )}
        </div>

        <div className={b('pagination')}>
            {Boolean(isShowMoreVisible && (postsOnPage?.length || feedCard)) && (
                <Button
                    view="outlined"
                    size="xl"
                    className={b('more-button')}
                    onClick={handleShowMore}
                >
                    {i18n(Keyset.ActionLoadMore)}
                </Button>
            )}
            {errorShowMore && (
                <div className={b('error-show-more')}>
                    <div>{i18n(Keyset.ErrorTitle)}</div>
                    <div>{i18n(Keyset.PostLoadError)}</div>
                </div>
            )}
            {Boolean(currentPage && postCountOnPage) && (
                <div className={b('paginator')}>
                    <Paginator
                        onPageChange={handlePageChange}
                        page={currentPage}
                        totalItems={postCountOnPage}
                        itemsPerPage={perPageInQuery}
                        maxPages={Infinity}
                        pageCountForShowSupportButtons={pageCountForShowSupportButtons}
                        visiblePagesCount={visiblePagesCount}
                        queryParams={queryParams}
                    />
                </div>
            )}
        </div>
    </div>
);
