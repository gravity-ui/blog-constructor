import {collectImages} from '@gravity-ui/page-constructor/server';

import {imagesPaths} from '../images-paths';

// The server entry also loads the Markdown renderer and its ESM-only plugins.
jest.mock('@diplodoc/transform', () => ({}));
jest.mock('@diplodoc/transform/lib/plugins', () => []);

test('keeps original URLs for blocks that bypass compression', () => {
    const blocks = [
        {type: 'banner-block', disableCompress: true, image: '/banner.jpg'},
        {type: 'blog-feed-block', image: '/feed.png'},
        {type: 'blog-author-block', image: '/author.jpg'},
        {type: 'other-block', image: '/other.png'},
    ];
    expect(collectImages({blocks}, {limit: 4, customPaths: imagesPaths})).toEqual([
        {src: '/banner.jpg'},
        {src: '/feed.png'},
        {src: '/author.jpg'},
        {src: '/other.png.webp'},
    ]);
});
