"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import axios from "axios";
import { frontendApi } from "@/lib/api";
import type { Resume, ResumeListItem, ResumePayload } from "@/lib/resume-types";
import type { NotificationItem } from "@/components/notification-center";

type ResumeContextValue = {
  resumes: ResumeListItem[];
  activeResume: Resume | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  selectResume: (resumeId: string) => Promise<void>;
  createResume: () => Promise<void>;
  updateResume: (payload: ResumePayload) => Promise<void>;
  deleteResume: (resumeId: string) => Promise<void>;
  duplicateResume: (resumeId: string) => Promise<void>;
  refreshResumes: () => Promise<ResumeListItem[]>;
  notifications: NotificationItem[];
};

const ResumeContext = createContext<ResumeContextValue | null>(null);

const defaultSections: ResumePayload["sections"] = [
  {
    type: "personal_info",
    content: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      website: ""
    }
  },
  { type: "summary", content: { text: "" } },
  { type: "experience", content: { items: [] } },
  { type: "education", content: { items: [] } },
  { type: "skills", content: { items: [] } }
];

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resumes, setResumes] = useState<ResumeListItem[]>([]);
  const [activeResume, setActiveResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const notificationTimeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const pushNotification = useCallback((message: string, tone: NotificationItem["tone"]) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setNotifications((current) => [...current, { id, message, tone }]);
    const timeout = setTimeout(() => {
      setNotifications((current) => current.filter((item) => item.id !== id));
      notificationTimeouts.current.delete(id);
    }, 3200);
    notificationTimeouts.current.set(id, timeout);
  }, []);

  useEffect(() => {
    const timeouts = notificationTimeouts.current;
    return () => {
      timeouts.forEach((timeout) => clearTimeout(timeout));
      timeouts.clear();
    };
  }, []);

  const refreshResumes = useCallback(async () => {
    const response = await frontendApi.get<ResumeListItem[]>("/resumes");
    setResumes(response.data);
    return response.data;
  }, []);

  const selectResume = useCallback(async (resumeId: string) => {
    const response = await frontendApi.get<Resume>(`/resumes/${resumeId}`);
    setActiveResume(response.data);
  }, []);

  const createResume = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const response = await frontendApi.post<Resume>("/resumes", {
        title: `Untitled Resume ${resumes.length + 1}`,
        sections: defaultSections
      });
      await refreshResumes();
      setActiveResume(response.data);
      pushNotification("Resume created successfully.", "success");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || "Unable to create resume.");
      } else {
        setError("Unable to create resume.");
      }
      pushNotification("Could not create the resume.", "error");
    } finally {
      setSaving(false);
    }
  }, [pushNotification, refreshResumes, resumes.length]);

  const updateResume = useCallback(
    async (payload: ResumePayload) => {
      if (!activeResume) {
        return;
      }

      setSaving(true);
      setError(null);
      try {
        const response = await frontendApi.put<Resume>(`/resumes/${activeResume.id}`, payload);
        setActiveResume(response.data);
        await refreshResumes();
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.detail || "Unable to update resume.");
        } else {
          setError("Unable to update resume.");
        }
        pushNotification("Could not save your changes.", "error");
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [activeResume, pushNotification, refreshResumes]
  );

  const deleteResume = useCallback(
    async (resumeId: string) => {
      setSaving(true);
      setError(null);
      try {
        await frontendApi.delete(`/resumes/${resumeId}`);
        const nextResumes = await refreshResumes();
        if (activeResume?.id === resumeId) {
          if (nextResumes.length > 0) {
            await selectResume(nextResumes[0].id);
          } else {
            setActiveResume(null);
          }
        }
        pushNotification("Resume deleted.", "success");
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.detail || "Unable to delete resume.");
        } else {
          setError("Unable to delete resume.");
        }
        pushNotification("Could not delete the resume.", "error");
      } finally {
        setSaving(false);
      }
    },
    [activeResume?.id, pushNotification, refreshResumes, selectResume]
  );

  const duplicateResume = useCallback(
    async (resumeId: string) => {
      setSaving(true);
      setError(null);
      try {
        const response = await frontendApi.post<Resume>(`/resumes/${resumeId}/duplicate`);
        await refreshResumes();
        setActiveResume(response.data);
        pushNotification("Resume duplicated successfully.", "success");
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.detail || "Unable to duplicate resume.");
        } else {
          setError("Unable to duplicate resume.");
        }
        pushNotification("Could not duplicate the resume.", "error");
      } finally {
        setSaving(false);
      }
    },
    [pushNotification, refreshResumes]
  );

  useEffect(() => {
    async function initialize() {
      setLoading(true);
      setError(null);
      try {
        const initialResumes = await refreshResumes();
        if (initialResumes.length > 0) {
          await selectResume(initialResumes[0].id);
        }
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.detail || "Unable to load resumes.");
        } else {
          setError("Unable to load resumes.");
        }
      } finally {
        setLoading(false);
      }
    }

    void initialize();
  }, [refreshResumes, selectResume]);

  const value = useMemo(
    () => ({
      resumes,
      activeResume,
      loading,
      saving,
      error,
      selectResume,
      createResume,
      updateResume,
      deleteResume,
      duplicateResume,
      refreshResumes,
      notifications
    }),
    [
      resumes,
      activeResume,
      loading,
      saving,
      error,
      selectResume,
      createResume,
      updateResume,
      deleteResume,
      duplicateResume,
      refreshResumes,
      notifications
    ]
  );

  return <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>;
}

export function useResumeStore() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error("useResumeStore must be used within a ResumeProvider");
  }
  return context;
}
