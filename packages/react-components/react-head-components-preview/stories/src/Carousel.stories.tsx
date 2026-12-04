import * as React from 'react';
import {
  Carousel as StockCarousel,
  CarouselCard as StockCard,
  CarouselNav as StockNav,
  CarouselNavButton as StockNavButton,
  CarouselNavContainer as StockNavContainer,
  CarouselSlider as StockSlider,
  CarouselViewport as StockViewport,
} from '@fluentui/react-carousel';
import { FluentProvider as StockProvider } from '@fluentui/react-components';
import {
  Carousel,
  CarouselAutoplayButton,
  CarouselCard,
  CarouselNav,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from '@fluentui/react-head-components-preview/carousel';
import { webLightTheme } from '@fluentui/react-theme';
import { FluentProvider, tokens } from '../../library/src';

export default { title: 'CSS Modules/Carousel' };

const items = ['Plan the project', 'Choose a design', 'Build the prototype', 'Collect feedback'];
const panelStyle: React.CSSProperties = {
  boxSizing: 'border-box',
  display: 'grid',
  placeItems: 'center',
  minBlockSize: '8rem',
  padding: tokens.spacingVerticalL,
  backgroundColor: tokens.colorNeutralBackground2,
  color: tokens.colorNeutralForeground1,
  fontSize: tokens.fontSizeBase400,
  fontWeight: tokens.fontWeightSemibold,
};
const fixtureStyle: React.CSSProperties = { inlineSize: '22rem', maxInlineSize: '100%' };
const pageLabel = (index: number, total: number) => `Page ${index} of ${total}`;

export const StockComparison = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: tokens.spacingHorizontalL }}>
    <StockProvider theme={webLightTheme} style={fixtureStyle} data-testid="stock-carousel">
      <StockCarousel aria-label="Featured projects" circular draggable={false}>
        <StockViewport>
          <StockSlider>
            {items.map(item => (
              <StockCard key={item} style={panelStyle}>
                {item}
              </StockCard>
            ))}
          </StockSlider>
        </StockViewport>
        <StockNavContainer
          layout="inline"
          autoplay={{ 'aria-label': 'Play' }}
          prev={{ 'aria-label': 'Previous' }}
          next={{ 'aria-label': 'Next' }}
        >
          <StockNav aria-label="Choose a page">
            {index => <StockNavButton aria-label={pageLabel(index + 1, items.length)} />}
          </StockNav>
        </StockNavContainer>
      </StockCarousel>
    </StockProvider>
    <FluentProvider mode="light" style={fixtureStyle} data-testid="candidate-carousel">
      <Carousel aria-label="Featured projects" circular getPageLabel={pageLabel}>
        <CarouselAutoplayButton />
        <CarouselPrevious />
        <CarouselViewport>
          {items.map(item => (
            <CarouselCard key={item} style={panelStyle}>
              {item}
            </CarouselCard>
          ))}
        </CarouselViewport>
        <CarouselNav />
        <CarouselNext />
      </Carousel>
    </FluentProvider>
  </div>
);

export const GroupedRtl = () => (
  <Carousel aria-label="Project stages" dir="rtl" appearance="elevated" groupSize={2} style={fixtureStyle}>
    <CarouselPrevious />
    <CarouselViewport>
      {items.map(item => (
        <CarouselCard key={item} style={panelStyle}>
          {item}
        </CarouselCard>
      ))}
    </CarouselViewport>
    <CarouselNav appearance="brand" />
    <CarouselNext />
  </Carousel>
);
