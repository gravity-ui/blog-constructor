import * as React from 'react';

import {useAnalytics} from '@gravity-ui/page-constructor';

import {FeedHeader} from '../../components/FeedHeader/FeedHeader';
import {Posts} from '../../components/Posts/Posts';
import {PostsError} from '../../components/PostsError/PostsError';
import {DefaultGoalIds} from '../../constants';
import {FeedContext} from '../../contexts/FeedContext';
import {RouterContext} from '../../contexts/RouterContext';
import {AnalyticsCounter} from '../../counters/utils';
import {FeedProps} from '../../models/blocks';
import {DefaultEventNames, FetchArgs, HandleChangeQueryParams} from '../../models/common';
import {getFeedQueryParams, prepareAnalyticsEvent, scrollOnPageChange} from '../../utils/common';
import {DEFAULT_PAGE, DEFAULT_ROWS_PER_PAGE} from '../constants';

import {ActionTypes, reducer} from './reducer';

const CONTAINER_ID = 'blog-cards';
const PAGE_QUERY = 'page';
const FIRST_PAGE = 1;

const getFeedCardPage = (position = 0, count = 0, perPage: number) =>
    Number.isInteger(position) && position > 0 && count > 0 && position <= count + 1
        ? Math.ceil(position / perPage)
        : 0;

export const Feed = ({image, title, resetTitleMargin}: FeedProps) => {
    const {
        posts,
        totalCount,
        filters,
        pinnedPost,
        feedCard,
        getPosts,
        pageCountForShowSupportButtons,
        visiblePagesCount,
    } = React.useContext(FeedContext);
    const router = React.useContext(RouterContext);
    const handleAnalytics = useAnalytics(DefaultEventNames.ShowMore);
    const additionalAnalyticsEvent = prepareAnalyticsEvent({
        name: DefaultGoalIds.showMore,
        counter: AnalyticsCounter.CrossSite,
    });
    const initialPage = Number(router.query?.page || DEFAULT_PAGE);
    const initialPerPage = Number(router.query?.perPage || DEFAULT_ROWS_PER_PAGE);
    const initialCardPage = getFeedCardPage(feedCard?.position, totalCount, initialPerPage);
    const initialLoad = React.useRef(Boolean(initialCardPage && initialPage > initialCardPage));
    const requestId = React.useRef(0);

    const [
        {
            errorLoad,
            errorShowMore,
            isFetching,
            isShowMoreVisible,
            lastLoadedCount,
            postCountOnPage,
            postsOnPage,
            pinnedPostOnPage,
            currentPage,
            firstPage,
            queryParams,
        },
        dispatch,
    ] = React.useReducer(reducer, {
        errorLoad: false,
        errorShowMore: false,
        isFetching: initialLoad.current,
        isShowMoreVisible: true,
        lastLoadedCount: posts?.length || 0,
        postCountOnPage: totalCount || 0,
        postsOnPage: initialPage === initialCardPage ? posts?.slice(0, initialPerPage - 1) : posts,
        pinnedPostOnPage: pinnedPost,
        currentPage: initialPage,
        firstPage: initialPage,
        queryParams: router.query || {},
    });

    const perPageInQuery = queryParams?.perPage
        ? Number(queryParams.perPage)
        : DEFAULT_ROWS_PER_PAGE;
    const feedCardPage = getFeedCardPage(feedCard?.position, postCountOnPage, perPageInQuery);
    const totalCards = postCountOnPage + Number(Boolean(feedCardPage));
    const feedCardOnPage =
        feedCard && feedCardPage >= firstPage && feedCardPage <= currentPage
            ? {...feedCard, position: feedCard.position - (firstPage - 1) * perPageInQuery}
            : undefined;

    const pageChange = (value: number) => {
        dispatch({type: ActionTypes.PageChange, payload: value});
    };

    const setIsFetching = (value: boolean) => {
        dispatch({type: ActionTypes.SetIsFetching, payload: value});
    };

    const setErrorLoad = (value: boolean) => {
        dispatch({type: ActionTypes.SetErrorLoad, payload: value});
    };

    const handleChangeQueryParams: HandleChangeQueryParams = React.useCallback(
        (value) => {
            dispatch({type: ActionTypes.QueryParamsChange, payload: value});

            const hasFirstPageQuery = Object.keys(value).some(
                (queryKey) => queryKey === PAGE_QUERY && value[queryKey] === FIRST_PAGE,
            );

            const result = hasFirstPageQuery
                ? {
                      ...value,
                      [PAGE_QUERY]: null,
                  }
                : {
                      ...value,
                  };

            router.updateQueryCallback(result);
        },
        [router],
    );

    const fetchData = React.useCallback(
        async ({page, query}: FetchArgs) => {
            if (query && getPosts) {
                const queryParamsForRequest = getFeedQueryParams(
                    {...queryParams, ...query},
                    page,
                    filters,
                );
                const data = await getPosts(queryParamsForRequest);
                const {page: requestedPage, perPage} = queryParamsForRequest;
                const cardPage = getFeedCardPage(feedCard?.position, data.count, perPage);

                if (!cardPage || requestedPage < cardPage) {
                    return data;
                }

                const pagePosts = data.posts.slice(0, perPage - 1);
                if (requestedPage > cardPage) {
                    const previousData = await getPosts({
                        ...queryParamsForRequest,
                        page: requestedPage - 1,
                    });
                    pagePosts.unshift(...previousData.posts.slice(perPage - 1, perPage));
                }

                return {...data, posts: pagePosts};
            } else {
                throw new Error('cant get request');
            }
        },
        [getPosts, queryParams, filters, feedCard],
    );

    const handleLoad = React.useCallback(
        async ({page, query}: FetchArgs) => {
            const pageNumber = Number(page || queryParams.page || DEFAULT_PAGE);
            const currentRequestId = ++requestId.current;

            handleChangeQueryParams(query);

            try {
                setErrorLoad(false);
                setIsFetching(true);

                const fetchedData = await fetchData({page: pageNumber, query});

                if (currentRequestId !== requestId.current) {
                    return;
                }

                if (fetchedData) {
                    dispatch({
                        type: ActionTypes.SetPosts,
                        payload: {
                            posts: fetchedData.posts,
                            pinnedPost: fetchedData.pinnedPost,
                            count: fetchedData.count,
                            page: pageNumber,
                        },
                    });
                }
            } catch (err) {
                if (currentRequestId !== requestId.current) {
                    return;
                }
                setErrorLoad(true);
            }

            scrollOnPageChange(CONTAINER_ID);

            setIsFetching(false);
        },
        [fetchData, handleChangeQueryParams, queryParams],
    );

    const handlePageChange = async (value: number) => {
        pageChange(value);
        handleLoad({
            page: value,
            query: {...queryParams, page: value},
        });
    };

    const handleShowMore = async () => {
        if (isFetching) {
            return;
        }

        handleAnalytics(additionalAnalyticsEvent);

        const nextPage = currentPage + 1;
        const currentRequestId = ++requestId.current;

        try {
            setIsFetching(true);
            const fetchedData = await fetchData({
                page: nextPage,
                query: {
                    page: nextPage,
                },
            });

            if (currentRequestId !== requestId.current) {
                return;
            }

            handleChangeQueryParams({
                page: nextPage,
            });

            if (fetchedData) {
                dispatch({
                    type: ActionTypes.SetShowMore,
                    payload: {
                        posts: (postsOnPage ?? []).concat(fetchedData.posts),
                        count: fetchedData.count,
                        currentPage: nextPage,
                        lastLoadedCount: fetchedData.posts.length,
                    },
                });
            }
        } catch (err) {
            if (currentRequestId !== requestId.current) {
                return;
            }
            dispatch({type: ActionTypes.SetErrorShowMore, payload: true});
        }

        setIsFetching(false);
    };

    const handleOnErrorReload = React.useCallback(() => {
        handleLoad({page: currentPage, query: queryParams});
    }, [currentPage, handleLoad, queryParams]);

    React.useEffect(() => {
        if (initialLoad.current) {
            initialLoad.current = false;
            handleLoad({page: initialPage, query: queryParams});
        }
    }, [handleLoad, initialPage, queryParams]);

    React.useEffect(() => {
        const loadedPostsCount = currentPage * perPageInQuery;
        dispatch({
            type: ActionTypes.SetIsShowMoreVisible,
            payload: loadedPostsCount < totalCards,
        });
    }, [currentPage, lastLoadedCount, perPageInQuery, totalCards]);

    return (
        <div>
            <FeedHeader
                verticalOffset="s"
                filters={filters}
                handleLoadData={handleLoad}
                queryParams={queryParams}
                background={{
                    fullWidth: true,
                    url: image,
                    disableCompress: true,
                }}
                title={title}
                resetTitleMargin={resetTitleMargin}
            />
            {errorLoad ? (
                <PostsError onButtonClick={handleOnErrorReload} />
            ) : (
                <Posts
                    containerId={CONTAINER_ID}
                    currentPage={currentPage}
                    isShowMoreVisible={isShowMoreVisible}
                    errorShowMore={errorShowMore}
                    postCountOnPage={totalCards}
                    perPageInQuery={perPageInQuery}
                    handleShowMore={handleShowMore}
                    handlePageChange={handlePageChange}
                    postsOnPage={postsOnPage}
                    pinnedPostOnPage={pinnedPostOnPage}
                    feedCard={feedCardOnPage}
                    isFetching={isFetching}
                    queryParams={queryParams}
                    pageCountForShowSupportButtons={pageCountForShowSupportButtons}
                    visiblePagesCount={visiblePagesCount}
                />
            )}
        </div>
    );
};
