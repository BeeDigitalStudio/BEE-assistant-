import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChatLauncher } from '../components/chat/ChatLauncher.jsx';
import { MessageBubble } from '../components/chat/MessageBubble.jsx';
import { QuickReplies } from '../components/chat/QuickReplies.jsx';
import { inquiryFormSchema } from '../schemas/forms.js';

describe('BEE Assistant UI components', () => {
  it('renders ChatLauncher and toggles cleanly', () => {
    const onClick = vi.fn();
    render(<ChatLauncher isOpen={false} onClick={onClick} />);
    const btn = screen.getByRole('button', { name: /open bee assistant/i });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders MessageBubble with recommended service pills', () => {
    render(
      <MessageBubble
        message={{
          id: '1',
          role: 'assistant',
          content: 'We craft bespoke responsive websites.',
          created_at: new Date().toISOString(),
          metadata: { recommendedServices: ['Website Design & Development'] },
        }}
      />
    );
    expect(screen.getByText('We craft bespoke responsive websites.')).toBeInTheDocument();
    expect(screen.getByText('Website Design & Development')).toBeInTheDocument();
  });

  it('fires QuickReplies selection callback', () => {
    const onSelect = vi.fn();
    render(<QuickReplies actions={['Explore our services', 'I need branding']} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('button', { name: 'I need branding' }));
    expect(onSelect).toHaveBeenCalledWith('I need branding');
  });

  it('validates inquiry form schema with optional contact info', () => {
    const valid = inquiryFormSchema.safeParse({
      requiredService: 'UI/UX Design',
      projectDescription: 'We want to redesign our customer portal.',
      email: '',
    });
    expect(valid.success).toBe(true);

    const badEmail = inquiryFormSchema.safeParse({
      requiredService: 'UI/UX Design',
      projectDescription: 'We want to redesign our customer portal.',
      email: 'not-an-email',
    });
    expect(badEmail.success).toBe(false);
  });
});
