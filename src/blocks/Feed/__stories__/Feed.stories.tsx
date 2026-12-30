import * as React from 'react';

import {
    Block,
    CardBase,
    PageConstructor,
    PageConstructorProvider,
} from '@gravity-ui/page-constructor';
import type {Meta, StoryFn} from '@storybook/react';
import isEqual from 'lodash/isEqual';

import {
    getDefaultStoryArgs,
    getFiltersConfig,
    getMultiRowFiltersConfig,
} from '../../../../.mocks/utils';
import customBlocks from '../../../constructor/blocksMap';
import {FeedContext, FeedContextProps} from '../../../contexts/FeedContext';
import {RouterContext} from '../../../contexts/RouterContext';
import {SettingsContext} from '../../../contexts/SettingsContext';
import {routerData} from '../../../demo/mocks';
import {Keyset, i18n} from '../../../i18n';
import {FeedProps} from '../../../models/blocks';
import {BlockType, GetPostsRequest, GetPostsType, PostsProps} from '../../../models/common';
import {Feed} from '../Feed';

import mockedPosts from '../../../../.mocks/posts.json';
import services from '../../../../.mocks/services.json';

export default {
    title: 'Blocks/Feed',
    component: Feed,
    args: {
        theme: 'light',
    },
} as Meta;

type FeedModel = {
    type: BlockType.Feed;
} & FeedProps;

const getPosts: GetPostsType = async (query: GetPostsRequest) => {
    const filteredPosts = mockedPosts.posts
        .filter(
            (post) =>
                !query.tags ||
                isEqual(
                    post.tags.map((tag) => tag.id.toString()),
                    (query.tags as string).split(','),
                ),
        )
        .filter(
            (post) =>
                !query.services ||
                isEqual(
                    post.services.map((service) => service.id.toString()),
                    (query.services as string).split(','),
                ),
        )
        .filter(
            (post) =>
                !query.search ||
                post.metaTitle.includes(query.search) ||
                post.content.includes(query.search),
        );

    return {
        ...mockedPosts,
        posts: filteredPosts,
        count: filteredPosts.length,
        totalCount: mockedPosts.totalCount,
    } as unknown as PostsProps;
};

const createTemplate = (contextData: FeedContextProps): StoryFn<FeedModel> => {
    const Template: StoryFn<FeedModel> = (args) => {
        const {isAnimationEnabled} = React.useContext(SettingsContext);

        return (
            <FeedContext.Provider value={contextData}>
                <RouterContext.Provider value={routerData}>
                    <PageConstructorProvider projectSettings={{isAnimationEnabled}}>
                        <PageConstructor
                            content={{blocks: [args] as unknown as Block[]}}
                            custom={customBlocks}
                        />
                    </PageConstructorProvider>
                </RouterContext.Provider>
            </FeedContext.Provider>
        );
    };

    return Template;
};

const defaultArgs = {
    type: BlockType.Feed,
    color: '#000',
    imageSize: 'm',
    ...getDefaultStoryArgs(),
} as FeedModel;

export const Default = createTemplate({
    ...mockedPosts,
    filters: getFiltersConfig(),
    getPosts,
} as unknown as FeedContextProps).bind({});

Default.args = defaultArgs;

export const MultiRowFilters = createTemplate({
    ...mockedPosts,
    filters: getMultiRowFiltersConfig(),
    getPosts,
} as unknown as FeedContextProps).bind({});

MultiRowFilters.args = {
    ...defaultArgs,
    resetTitleMargin: true,
};

const paginationPosts = Array.from({length: 36}, (_, index) => ({
    ...mockedPosts.posts[index % mockedPosts.posts.length],
    id: index + 1,
    title: `Post ${index + 1}`,
})) as unknown as (PostsProps['posts'][number] & {services: typeof services})[];

const getPaginatedPosts: GetPostsType = async (query) => {
    const {page, perPage, search} = query;
    const selectedServices = query.services ? String(query.services).split(',') : [];
    const posts = paginationPosts
        .filter(({title}) => !search || title.toLowerCase().includes(search.toLowerCase()))
        .filter((post) => !query.tags || post.tags.some(({slug}) => slug === query.tags))
        .filter(
            (post) =>
                !selectedServices.length ||
                post.services.some(({id}) => selectedServices.includes(String(id))),
        );

    return {
        posts: posts.slice((page - 1) * perPage, page * perPage),
        count: posts.length,
        totalCount: posts.length,
    };
};

export const WithFeedCard: StoryFn<{initialPage: number; position: number}> = ({
    initialPage,
    position,
}) => {
    const {isAnimationEnabled} = React.useContext(SettingsContext);

    return (
        <RouterContext.Provider
            value={{
                ...routerData,
                query: {page: initialPage, perPage: 12},
                updateQueryCallback: () => undefined,
            }}
        >
            <FeedContext.Provider
                value={{
                    posts: paginationPosts.slice((initialPage - 1) * 12, initialPage * 12),
                    totalCount: paginationPosts.length,
                    getPosts: getPaginatedPosts,
                    filters: [
                        {type: 'search', queryParamName: 'search'},
                        {
                            type: 'select',
                            queryParamName: 'tags',
                            allLabel: i18n(Keyset.AllTags),
                            options: mockedPosts.posts.flatMap((post) =>
                                post.tags.map(({name, slug}) => ({content: name, value: slug})),
                            ),
                        },
                        {
                            type: 'select',
                            queryParamName: 'services',
                            allLabel: i18n(Keyset.AllServices),
                            options: mockedPosts.posts.flatMap((post) =>
                                post.services.map(({name, id}) => ({
                                    content: name,
                                    value: String(id),
                                })),
                            ),
                            multiple: true,
                            filterable: true,
                            hasClear: true,
                        },
                    ],
                    feedCard: {
                        position,
                        content: (
                            <CardBase>
                                <CardBase.Content>
                                    <h2>Banner</h2>
                                    <p>Position {position}</p>
                                </CardBase.Content>
                            </CardBase>
                        ),
                    },
                }}
            >
                <PageConstructorProvider projectSettings={{isAnimationEnabled}}>
                    <Feed
                        key={`${initialPage}-${position}`}
                        image={defaultArgs.image}
                        title="Feed pagination"
                    />
                </PageConstructorProvider>
            </FeedContext.Provider>
        </RouterContext.Provider>
    );
};

WithFeedCard.args = {initialPage: 1, position: 6};
WithFeedCard.parameters = {docs: {source: {type: 'code'}}};
WithFeedCard.argTypes = {
    initialPage: {control: {type: 'number', min: 1, max: 4, step: 1}},
    position: {control: {type: 'number', min: 1, max: paginationPosts.length + 1, step: 1}},
};
