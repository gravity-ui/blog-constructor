import type {ImagePath} from '@gravity-ui/page-constructor/server';

import {BlockType} from '../models/common';

export const imagesPaths: ImagePath[] = [
    {blockType: BlockType.Feed, path: 'image', disableCompress: true},
    {blockType: BlockType.Author, path: 'image', disableCompress: true},
];
