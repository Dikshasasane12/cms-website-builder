import { useState } from 'react';
import type { FormEvent } from 'react';

import type { WebsiteComponent, FormField } from '../../../types/website.types';
import { submitForm } from '../../../api/websiteApi';

import {
  getAnimationStyle,
  getBoxShadow,
  getOpacity,
} from '../../../utils/effects';

interface Props {
  component: WebsiteComponent;
  isPreview?: boolean;

  // Only known on the published site and in the editor's own Preview,
  // once the site has been saved at least once — see PageRenderer.tsx /
  // WebsitePreview.tsx / App.tsx for where these come from. Without a
  // websiteId there's nowhere to save the submission to.
  websiteId?: string | null;
  pageId?: number;
  pageName?: string;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

// A simple, editable form template (enquiry / contact-us style). On the
// published site (or the editor's Preview, once saved), submitting it
// sends the field values to the backend and stores them against this
// website — see FormSubmissionsController on the API side.
function FormRenderer({ component, isPreview, websiteId, pageId, pageName }: Props) {
  const style = component.style;
  const fields: FormField[] = component.content.fields ?? [];
  const isInline = style.fieldLayout === 'inline';
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isPreview) return;

    if (!websiteId) {
      alert('Save and publish this website first — submissions need a saved site to be stored against.');
      return;
    }

    // Each input/textarea below carries name={field.id}, so FormData can
    // read every value straight off the form without controlled state.
    const formData = new FormData(event.currentTarget);
    const data: Record<string, string> = {};
    fields.forEach((field) => {
      data[field.label] = String(formData.get(field.id) ?? '');
    });

    setStatus('sending');

    try {
      await submitForm(websiteId, {
        formComponentId: component.id,
        pageId: pageId ?? 0,
        formTitle: component.content.title ?? '',
        pageName: pageName ?? '',
        data,
      });

      setStatus('sent');
    } catch (error) {
      console.error('Form submission failed:', error);
      setStatus('error');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: style.fieldGap ?? 12,
        padding: style.padding,
        backgroundColor: style.backgroundColor,
        borderWidth: style.borderWidth,
        borderStyle: 'solid',
        borderColor: style.borderColor,
        borderRadius: style.borderRadius,
        fontSize: style.fontSize,
        fontFamily: 'inherit',
        opacity: getOpacity(style.opacity),
        boxShadow: getBoxShadow(style.boxShadow),
        ...getAnimationStyle(style, isPreview),
      }}
    >
      {component.content.title && (
        <h3 style={{ margin: 0, color: style.labelColor }}>{component.content.title}</h3>
      )}

      {status === 'sent' ? (
        <p style={{ color: style.labelColor, margin: 0 }}>
          Thanks! Your message has been received.
        </p>
      ) : (
        <>
          {fields.map((field) => (
            <div
              key={field.id}
              style={{
                display: 'flex',
                flexDirection: isInline ? 'row' : 'column',
                alignItems: isInline ? 'center' : 'stretch',
                gap: isInline ? 10 : 4,
              }}
            >
              <label
                style={{
                  color: style.labelColor,
                  fontSize: style.fontSize,
                  minWidth: isInline ? 110 : undefined,
                  flexShrink: 0,
                }}
              >
                {field.label}
                {field.required ? ' *' : ''}
              </label>

              {field.type === 'textarea' ? (
                <textarea
                  name={field.id}
                  required={field.required}
                  readOnly={!isPreview}
                  rows={3}
                  style={{
                    flex: 1,
                    fontSize: style.fontSize,
                    fontFamily: 'inherit',
                    padding: 8,
                    borderRadius: 6,
                    border: `1px solid ${style.inputBorderColor}`,
                    backgroundColor: style.inputBackgroundColor,
                    color: style.inputTextColor,
                    resize: 'vertical',
                  }}
                />
              ) : (
                <input
                  name={field.id}
                  type={field.type === 'phone' ? 'tel' : field.type}
                  required={field.required}
                  readOnly={!isPreview}
                  style={{
                    flex: 1,
                    fontSize: style.fontSize,
                    fontFamily: 'inherit',
                    padding: 8,
                    borderRadius: 6,
                    border: `1px solid ${style.inputBorderColor}`,
                    backgroundColor: style.inputBackgroundColor,
                    color: style.inputTextColor,
                  }}
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={status === 'sending'}
            style={{
              alignSelf: 'flex-start',
              padding: '10px 20px',
              borderRadius: 6,
              border: 'none',
              backgroundColor: style.buttonBackgroundColor,
              color: style.buttonTextColor,
              fontSize: style.fontSize,
              fontFamily: 'inherit',
              cursor: isPreview ? 'pointer' : 'inherit',
              opacity: status === 'sending' ? 0.7 : 1,
            }}
          >
            {status === 'sending'
              ? 'Sending…'
              : component.content.submitButtonText || 'Submit'}
          </button>

          {status === 'error' && (
            <p style={{ margin: 0, fontSize: 13, color: '#b91c1c' }}>
              Something went wrong sending this. Please try again.
            </p>
          )}
        </>
      )}
    </form>
  );
}

export default FormRenderer;