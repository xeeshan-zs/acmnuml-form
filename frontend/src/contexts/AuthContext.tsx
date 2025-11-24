import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type { UserProfile } from '../types';

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    loading: boolean;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);

            if (firebaseUser) {
                console.log('AuthContext: User authenticated', firebaseUser.uid);
                try {
                    const docRef = doc(db, 'users', firebaseUser.uid);
                    console.log('AuthContext: Fetching profile from', docRef.path);

                    const userDoc = await getDoc(docRef);

                    if (userDoc.exists()) {
                        console.log('AuthContext: Profile found', userDoc.data());
                        setUserProfile(userDoc.data() as UserProfile);
                    } else {
                        console.error('AuthContext: User profile not found for UID:', firebaseUser.uid);

                        // Auto-create the profile if it doesn't exist
                        console.log('AuthContext: Auto-creating user profile...');
                        const newProfile: UserProfile = {
                            uid: firebaseUser.uid,
                            email: firebaseUser.email || '',
                            displayName: firebaseUser.displayName || 'User',
                            role: 'admin', // Default to admin for now
                            orgId: 'ACM_NUML_Lahore'
                        };

                        try {
                            await setDoc(docRef, newProfile);
                            console.log('AuthContext: Profile created successfully');
                            setUserProfile(newProfile);
                        } catch (createError) {
                            console.error('AuthContext: Failed to create profile:', createError);
                            setUserProfile(null);
                        }
                    }
                } catch (error) {
                    console.error('Error fetching user profile:', error);
                    setUserProfile(null);
                }
            } else {
                console.log('AuthContext: No user authenticated');
                setUserProfile(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signOut = async () => {
        await firebaseSignOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, userProfile, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
