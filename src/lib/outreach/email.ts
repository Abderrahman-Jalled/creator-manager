import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

interface EmailOptions {
  to: string
  subject: string
  body: string
  from?: string
  replyTo?: string
}

export async function sendPitchEmail(options: EmailOptions): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const { data, error } = await resend.emails.send({
      from: options.from || 'Talent Team <talent@creatormgr.com>',
      to: options.to,
      subject: options.subject,
      html: formatEmailHtml(options.body),
      replyTo: options.replyTo || 'talent@creatormgr.com',
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, id: data?.id }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

function formatEmailHtml(body: string): string {
  const paragraphs = body.split('\n\n').map(p => `<p style="margin-bottom: 12px; line-height: 1.6;">${p.replace(/\n/g, '<br>')}</p>`).join('')

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; color: #333;">
      ${paragraphs}
    </div>
  `
}

export async function sendFollowUpEmail(options: EmailOptions & { followupNumber: number }): Promise<{ success: boolean; id?: string; error?: string }> {
  const prefix = options.followupNumber === 1
    ? 'Just following up on my previous email — '
    : 'Following up one last time — '

  return sendPitchEmail({
    ...options,
    body: prefix + options.body,
  })
}
