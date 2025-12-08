import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { toast } from 'sonner@2.0.3';

/**
 * AutoUserFixer - Automatically fixes missing user records
 * Runs silently in the background on app start
 */
export function AutoUserFixer() {
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    if (hasRun) return;

    const fixOrphanedUsers = async () => {
      try {
        console.log('🔧 Auto-fixer: Checking for orphaned auth users...');

        // Get current session
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user) {
          console.log('ℹ️ No active session, skipping auto-fix');
          return;
        }

        // Check if user exists in database
        const { data: dbUser, error: checkError } = await supabase
          .from('users')
          .select('id')
          .eq('id', session.user.id)
          .single();

        if (checkError && checkError.code === 'PGRST116') {
          // User doesn't exist in database - create it!
          console.log('🆕 Auto-fixer: Creating missing user record...');

          const userData = {
            id: session.user.id,
            auth_id: session.user.id, // CRITICAL: Set auth_id for RLS policies
            email: session.user.email || '',
            first_name: session.user.user_metadata?.first_name || 
                       session.user.user_metadata?.full_name?.split(' ')[0] || 
                       session.user.email?.split('@')[0] || 
                       'User',
            last_name: session.user.user_metadata?.last_name ||
                      session.user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || 
                      '',
            is_product_seller: false,
            is_book_seller: false,
            is_admin: false,
            profile_image: session.user.user_metadata?.avatar_url || '',
          };

          const { error: insertError } = await supabase
            .from('users')
            .insert([userData]);

          if (insertError) {
            console.error('❌ Auto-fixer failed:', insertError);
            toast.error('Failed to create user profile. Please contact support.');
          } else {
            console.log('✅ Auto-fixer: User record created successfully!');
            toast.success('User profile created! Please refresh the page.');
            
            // Reload the page after 2 seconds
            setTimeout(() => {
              window.location.reload();
            }, 2000);
          }
        } else if (dbUser) {
          console.log('✅ Auto-fixer: User record exists, all good!');
        }

        setHasRun(true);
      } catch (error) {
        console.error('❌ Auto-fixer error:', error);
      }
    };

    // Run after a short delay to let auth initialize
    const timer = setTimeout(fixOrphanedUsers, 1000);

    return () => clearTimeout(timer);
  }, [hasRun]);

  // This component doesn't render anything
  return null;
}
