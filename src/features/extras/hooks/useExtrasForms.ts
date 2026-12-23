import { useState } from 'react';

export interface ContactFormState {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}

export interface NoteFormState {
  title: string;
  content: string;
}

const EMPTY_CONTACT_FORM: ContactFormState = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
};

const EMPTY_NOTE_FORM: NoteFormState = {
  title: '',
  content: '',
};

/** Groups Contacts & Notes selection and editor form state out of App.tsx. */
export function useExtrasForms() {
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState<ContactFormState>(EMPTY_CONTACT_FORM);
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [noteForm, setNoteForm] = useState<NoteFormState>(EMPTY_NOTE_FORM);
  const [isEditingNote, setIsEditingNote] = useState(false);

  return {
    selectedContact,
    setSelectedContact,
    selectedNote,
    setSelectedNote,
    contactForm,
    setContactForm,
    isEditingContact,
    setIsEditingContact,
    noteForm,
    setNoteForm,
    isEditingNote,
    setIsEditingNote,
  };
}
