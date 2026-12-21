import {ThemeProvider} from '@gravity-ui/uikit';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {SelectFilter} from '../SelectFilter';

const props = {
    allLabel: 'All topics',
    options: [{value: 'news', content: 'News'}],
};

describe('SelectFilter', () => {
    it.each([undefined, null, ''])(
        'selects All topics without counting a filter for initialValue %p',
        async (initialValue) => {
            const user = userEvent.setup();
            const onChange = jest.fn();
            const onClose = jest.fn();
            render(
                <SelectFilter
                    {...props}
                    hasClear
                    initialValue={initialValue}
                    onChange={onChange}
                    onClose={onClose}
                />,
                {wrapper: ThemeProvider},
            );

            expect(screen.queryByRole('button')).not.toBeInTheDocument();
            await user.click(screen.getByRole('combobox'));
            expect(await screen.findByRole('option', {selected: true})).toHaveTextContent(
                'All topics',
            );
            await user.keyboard('{Escape}');
            expect(onChange).not.toHaveBeenCalled();
            expect(onClose).toHaveBeenCalledWith({selectedValues: [], changesCount: 0});
        },
    );

    it('selects All topics again after resetting a topic', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<SelectFilter {...props} initialValue={undefined} onChange={onChange} />, {
            wrapper: ThemeProvider,
        });

        const control = screen.getByRole('combobox');
        await user.click(control);
        await user.click(await screen.findByRole('option', {name: 'News'}));
        expect(onChange).toHaveBeenLastCalledWith('news');

        await user.click(control);
        expect(await screen.findByRole('option', {selected: true})).toHaveTextContent('News');
        await user.click(screen.getByRole('option', {name: 'All topics'}));
        expect(onChange).toHaveBeenLastCalledWith('');

        await user.click(control);
        expect(await screen.findByRole('option', {selected: true})).toHaveTextContent('All topics');
    });
});
