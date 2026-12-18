import React, { useEffect, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';

const GoogleLoginButton = () => {
  const { login } = useContext(AuthContext);

  useEffect(() => {
    console.log('GoogleLoginButton: Initializing Google Sign-In...');
    
    // Load Google Sign-In script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client?hl=en';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      console.log('GoogleLoginButton: Google script loaded successfully');
      initializeGoogleSignIn();
    };
    script.onerror = () => {
      console.error('GoogleLoginButton: Failed to load Google script');
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const initializeGoogleSignIn = async () => {
    if (typeof window.google === 'undefined') {
      console.error('GoogleLoginButton: Google API not loaded');
      return;
    }

    try {
      console.log('GoogleLoginButton: Rendering Google Sign-In button...');

      // Prefer build-time env var, but fall back to backend-provided config
      let clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
      if (!clientId) {
        try {
          const apiUrl = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8001';
          console.log('GoogleLoginButton: fetching client config from', `${apiUrl}/api/google-client-config`);
          const cfgRes = await fetch(`${apiUrl}/api/google-client-config`);
          if (cfgRes.ok) {
            const cfg = await cfgRes.json();
            clientId = cfg?.client_id;
            console.log('GoogleLoginButton: received client_id from backend');
          } else {
            console.error('GoogleLoginButton: failed to fetch client config', cfgRes.status);
          }
        } catch (err) {
          console.error('GoogleLoginButton: error fetching client config', err);
        }
      }

      if (!clientId) {
        console.error('GoogleLoginButton: No Google client_id available');
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        auto_select: false,
      });
      console.log('GoogleLoginButton: Initialized with Client ID:', clientId.substring(0, 10) + '...');

      window.google.accounts.id.renderButton(
        document.getElementById('googleSignInButton'),
        {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          locale: 'en',
        }
      );
      
      console.log('GoogleLoginButton: Button rendered successfully');
    } catch (error) {
      console.error('GoogleLoginButton: Error initializing:', error);
    }
  };

  const handleCredentialResponse = async (response) => {
    console.log('GoogleLoginButton: Received credential response');
    const id_token = response?.credential;
    
    if (!id_token) {
      console.warn('GoogleLoginButton: No id_token in Google response');
      return;
    }

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8001';
      console.log('GoogleLoginButton: Sending token to backend:', `${apiUrl}/api/google`);

      const res = await fetch(`${apiUrl}/api/google`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id_token }),
      });

      const data = await res.json();
      console.log('GoogleLoginButton: Backend response status:', res.status);

      if (data?.access_token) {
        console.log('GoogleLoginButton: Login successful');
        login(data.access_token, { 
          email: data.email,
          name: data.user?.name || data.email,
          canSave: Boolean(data.user?.can_save), // the backend enforces this; the flag only enables the Save button
        });
      } else {
        console.warn('GoogleLoginButton: Auth failed - no access_token in response');
        alert('Login failed. Please try again.');
      }
    } catch (err) {
      console.error('GoogleLoginButton: Error sending token to backend:', err);
      alert('Network error. Please check your connection and try again.');
    }
  };

  return (
    <div>
      <div id="googleSignInButton"></div>
    </div>
  );
};

export default GoogleLoginButton;
