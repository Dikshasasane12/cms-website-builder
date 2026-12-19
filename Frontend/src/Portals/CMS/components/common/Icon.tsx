import { getIcon } from '../../utils/iconLibrary';

type Props = { name?: string; size?: number; strokeWidth?: number };

function Icon({ name, size = 24, strokeWidth = 2 }: Props) {
  const Lucide = getIcon(name);
  return <Lucide size={size} strokeWidth={strokeWidth} />;
}

export default Icon;