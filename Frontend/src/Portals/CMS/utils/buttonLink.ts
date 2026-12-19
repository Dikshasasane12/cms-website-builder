export type ButtonLinkType = 'none' | 'page' | 'url';

// Which kind of link a Button component has. Buttons saved before
// `linkType` existed only have `content.link`, so a non-empty link is
// treated as a plain URL and nothing else as "no link".
export function getButtonLinkType(content: Record<string, any>): ButtonLinkType {
  if (content.linkType === 'none' || content.linkType === 'page' || content.linkType === 'url') {
    return content.linkType;
  }
  return content.link ? 'url' : 'none';
}