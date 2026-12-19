import TextRenderer from './TextRenderer';
import ImageRenderer from './ImageRenderer';
import ButtonRenderer from './ButtonRenderer';
import ContainerRenderer from './ContainerRenderer';
import FormRenderer from './FormRenderer';
import CarouselRenderer from './CarouselRenderer';
import SearchRenderer from './SearchRenderer';
import LogoTickerRenderer from './LogoTickerRenderer';
import TextTickerRenderer from './TextTickerRenderer';
import IconRenderer from './IconRenderer';
import CardRenderer from './CardRenderer';
import CardGridRenderer from './CardGridRenderer';
import ElementRenderer from './ElementRenderer';
import LocationMapRenderer from './LocationMapRenderer';
import LinkRenderer from './LinkRenderer';
import TableRenderer from './TableRenderer';
import VideoRenderer from './VideoRenderer';
import AudioRenderer from './AudioRenderer';
import FaqRenderer from './FaqRenderer';
import CounterRenderer from './CounterRenderer';

export const componentRegistry = {
  Text: TextRenderer,
  Image: ImageRenderer,
  Button: ButtonRenderer,
  Container: ContainerRenderer,
  Form: FormRenderer,
  Carousel: CarouselRenderer,
  Search: SearchRenderer,
  LogoTicker: LogoTickerRenderer,
  TextTicker: TextTickerRenderer,
  Icon: IconRenderer,
  Card: CardRenderer,
  CardGrid: CardGridRenderer,
  Element: ElementRenderer,
  LocationMap: LocationMapRenderer,
  Link: LinkRenderer,
  Table: TableRenderer,
  Video: VideoRenderer,
  Audio: AudioRenderer,
  Faq: FaqRenderer,
  Counter: CounterRenderer,
};