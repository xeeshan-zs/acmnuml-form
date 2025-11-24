export type UserRole = 'admin' | 'member' | 'viewer';

export interface UserProfile {
    uid: string;
    email: string;
    displayName?: string;
    role: UserRole;
    orgId: string;
    assignedForms?: Record<string, string[]>; // formId -> permissions
}

export interface Form {
    id: string;
    title: string;
    description?: string;
    questions: Question[];
    settings: FormSettings;
    createdBy: string;
    createdAt: any; // Timestamp
    updatedAt: any; // Timestamp
    orgId: string;
}

export interface FormSettings {
    isPublic: boolean;
    requireSignIn: boolean;
    closeDate?: any; // Timestamp
    maxResponses?: number;
}

export type QuestionType =
    | 'short_text'
    | 'paragraph'
    | 'single_choice'
    | 'multiple_choice'
    | 'dropdown'
    | 'date'
    | 'file_upload'
    | 'linear_scale';

export interface Question {
    id: string;
    type: QuestionType;
    label: string;
    description?: string;
    required: boolean;
    options?: string[]; // For choice questions
    validation?: {
        minLength?: number;
        maxLength?: number;
        pattern?: string;
    };
}

export interface FormResponse {
    id: string;
    formId: string;
    submittedAt: any; // Timestamp
    submittedBy?: string; // uid if auth
    answers: Record<string, any>; // questionId -> value
}
