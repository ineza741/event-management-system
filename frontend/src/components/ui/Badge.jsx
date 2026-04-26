import { statusTone } from '../../utils/formatters';

export default function Badge({ children, tone }) {
  return <span className={`badge badge-${tone || statusTone(children)}`}>{children}</span>;
}
