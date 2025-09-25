// Test email functionality
import { sendEmail } from '@/lib/email';

export async function testEmailConnection() {
  try {
    console.log('Testing email connection...');
    console.log('EMAIL_USER:', process.env.EMAIL_USER);
    console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? 'Set' : 'Not set');

    await sendEmail(
      'test@example.com',
      'Test Email',
      'This is a test email.',
      '<p>This is a test email.</p>'
    );

    console.log('Email test successful');
    return { success: true };
  } catch (error) {
    console.error('Email test failed:', error);
    return { success: false, error: error.message };
  }
}
