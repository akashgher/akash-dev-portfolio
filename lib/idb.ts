/**
 * Sky AI Local Database Engine
 * Powered by IndexedDB for high-performance client-side persistence.
 */

const DB_NAME = "sky_ai_local_db";
const DB_VERSION = 6;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  attachments?: string[]; // IDs of attachments
  links?: Array<{ label: string; url: string; icon?: string }>;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  data: Blob | string;
  timestamp: number;
}

export interface QuickNote {
  id: string;
  content: string;
  timestamp: number;
  title?: string;
  coverImg?: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  timestamp: number;
}

export interface ToDoItem {
  id: string;
  text: string;
  completed: boolean;
  timestamp: number;
}

export interface LocalUser {
  username: string;
  password?: string; // Optional for local mode
  name?: string;
  avatar?: string;
  createdAt: number;
}

export interface CourseEnrollment {
  courseSlug: string;
  enrolledAt: number;
  completedAt?: number;
  userName?: string;
  certificateId?: string;
}

export interface LessonProgress {
  id: string; // courseSlug_moduleIdx_lessonIdx
  courseSlug: string;
  moduleIndex: number;
  lessonIndex: number;
  completedAt: number;
}

export class SkyDB {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    if (this.db) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Messages Store
        if (!db.objectStoreNames.contains("messages")) {
          db.createObjectStore("messages", { keyPath: "id" });
        }

        // Attachments Store
        if (!db.objectStoreNames.contains("attachments")) {
          db.createObjectStore("attachments", { keyPath: "id" });
        }

        // Quick Notes Store
        if (!db.objectStoreNames.contains("notes")) {
          db.createObjectStore("notes", { keyPath: "id" });
        }

        // Project Ideas Store
        if (!db.objectStoreNames.contains("ideas")) {
          db.createObjectStore("ideas", { keyPath: "id" });
        }

        // To-Do Store
        if (!db.objectStoreNames.contains("todos")) {
          db.createObjectStore("todos", { keyPath: "id" });
        }

        // Favorites Store
        if (!db.objectStoreNames.contains("favorites")) {
          db.createObjectStore("favorites", { keyPath: "id" });
        }

        // Saved Posts Store
        if (!db.objectStoreNames.contains("saved_posts")) {
          db.createObjectStore("saved_posts", { keyPath: "id" });
        }

        // Cart Store
        if (!db.objectStoreNames.contains("cart")) {
          db.createObjectStore("cart", { keyPath: "id" });
        }

        // Local Users Store
        if (!db.objectStoreNames.contains("users")) {
          db.createObjectStore("users", { keyPath: "username" });
        }

        // Settings Store (key-value pairs for guest profile)
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "key" });
        }

        // Course Enrollments Store
        if (!db.objectStoreNames.contains("course_enrollments")) {
          db.createObjectStore("course_enrollments", { keyPath: "courseSlug" });
        }

        // Lesson Progress Store
        if (!db.objectStoreNames.contains("lesson_progress")) {
          const lpStore = db.createObjectStore("lesson_progress", { keyPath: "id" });
          lpStore.createIndex("byCourse", "courseSlug", { unique: false });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        
        this.db.onversionchange = () => {
          this.db?.close();
          this.db = null;
        };

        this.db.onclose = () => {
          this.db = null;
        };

        resolve();
      };

      request.onerror = (event) => {
        console.error("SkyDB: Initialization failed", event);
        reject("Failed to open IndexedDB");
      };
    });
  }

  // --- Messages ---
  async saveMessage(message: ChatMessage): Promise<void> {
    await this.init();
    return this.performTransaction("messages", "readwrite", (store) => store.put(message), "save", message);
  }

  async getAllMessages(): Promise<ChatMessage[]> {
    await this.init();
    const messages = await this.performTransaction("messages", "readonly", (store) => store.getAll()) as ChatMessage[];
    return messages.sort((a, b) => a.timestamp - b.timestamp);
  }

  async clearChat(): Promise<void> {
    await this.init();
    return this.performTransaction("messages", "readwrite", (store) => store.clear(), "delete", { clearAll: true });
  }

  // --- Quick Notes ---
  async saveNote(note: QuickNote): Promise<void> {
    await this.init();
    return this.performTransaction("notes", "readwrite", (store) => store.put(note), "save", note);
  }

  async getAllNotes(): Promise<QuickNote[]> {
    await this.init();
    return this.performTransaction("notes", "readonly", (store) => store.getAll()) as Promise<QuickNote[]>;
  }

  async deleteNote(id: string): Promise<void> {
    await this.init();
    return this.performTransaction("notes", "readwrite", (store) => store.delete(id), "delete", { id });
  }

  // --- Project Ideas ---
  async saveIdea(idea: ProjectIdea): Promise<void> {
    await this.init();
    return this.performTransaction("ideas", "readwrite", (store) => store.put(idea), "save", idea);
  }

  async getAllIdeas(): Promise<ProjectIdea[]> {
    await this.init();
    return this.performTransaction("ideas", "readonly", (store) => store.getAll()) as Promise<ProjectIdea[]>;
  }

  async deleteIdea(id: string): Promise<void> {
    await this.init();
    return this.performTransaction("ideas", "readwrite", (store) => store.delete(id), "delete", { id });
  }

  // --- To-Do Items ---
  async saveTodo(todo: ToDoItem): Promise<void> {
    await this.init();
    return this.performTransaction("todos", "readwrite", (store) => store.put(todo), "save", todo);
  }

  async getAllTodos(): Promise<ToDoItem[]> {
    await this.init();
    return this.performTransaction("todos", "readonly", (store) => store.getAll()) as Promise<ToDoItem[]>;
  }

  async deleteTodo(id: string): Promise<void> {
    await this.init();
    return this.performTransaction("todos", "readwrite", (store) => store.delete(id), "delete", { id });
  }

  // --- Favorites ---
  async saveFavorite(fav: any): Promise<void> {
    await this.init();
    return this.performTransaction("favorites", "readwrite", (store) => store.put(fav), "save", fav);
  }

  async deleteFavorite(id: string): Promise<void> {
    await this.init();
    return this.performTransaction("favorites", "readwrite", (store) => store.delete(id), "delete", { id });
  }

  async getAllFavorites(): Promise<any[]> {
    await this.init();
    return this.performTransaction("favorites", "readonly", (store) => store.getAll()) as Promise<any[]>;
  }

  // --- Saved Posts ---
  async savePost(post: any): Promise<void> {
    await this.init();
    return this.performTransaction("saved_posts", "readwrite", (store) => store.put(post), "save", post);
  }

  async getAllSavedPosts(): Promise<any[]> {
    await this.init();
    return this.performTransaction("saved_posts", "readonly", (store) => store.getAll()) as Promise<any[]>;
  }

  async deleteSavedPost(id: string): Promise<void> {
    await this.init();
    return this.performTransaction("saved_posts", "readwrite", (store) => store.delete(id), "delete", { id });
  }

  // --- Cart ---
  async addToCart(item: any): Promise<void> {
    await this.init();
    return this.performTransaction("cart", "readwrite", (store) => store.put(item), "save", item);
  }

  async removeFromCart(id: string): Promise<void> {
    await this.init();
    return this.performTransaction("cart", "readwrite", (store) => store.delete(id), "delete", { id });
  }

  async getCart(): Promise<any[]> {
    await this.init();
    return this.performTransaction("cart", "readonly", (store) => store.getAll()) as Promise<any[]>;
  }

  // --- Local Users ---
  async saveUser(user: LocalUser): Promise<void> {
    await this.init();
    return this.performTransaction("users", "readwrite", (store) => store.put(user));
  }

  async getUser(username: string): Promise<LocalUser | undefined> {
    await this.init();
    return this.performTransaction("users", "readonly", (store) => store.get(username)) as Promise<LocalUser>;
  }

  // --- Attachments ---
  async saveAttachment(attachment: Attachment): Promise<void> {
    await this.init();
    return this.performTransaction("attachments", "readwrite", (store) => store.put(attachment));
  }

  async getAttachment(id: string): Promise<Attachment | undefined> {
    await this.init();
    return this.performTransaction("attachments", "readonly", (store) => store.get(id)) as Promise<Attachment>;
  }

  // --- Settings (key-value) ---
  async saveSetting(key: string, value: any): Promise<void> {
    await this.init();
    return this.performTransaction("settings", "readwrite", (store) => store.put({ key, value, updatedAt: Date.now() }));
  }

  async getSetting(key: string): Promise<any> {
    await this.init();
    const record = await this.performTransaction("settings", "readonly", (store) => store.get(key)) as { key: string; value: any } | undefined;
    return record?.value ?? null;
  }

  async getAllSettings(): Promise<Record<string, any>> {
    await this.init();
    const records = await this.performTransaction("settings", "readonly", (store) => store.getAll()) as Array<{ key: string; value: any }>;
    const result: Record<string, any> = {};
    for (const r of records) result[r.key] = r.value;
    return result;
  }

  // --- Course Enrollments ---
  async enrollInCourse(courseSlug: string, userName?: string, certificateId?: string): Promise<void> {
    await this.init();
    const finalCertId = certificateId || `SKY-CERT-${courseSlug.substring(0, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const enrollment: CourseEnrollment = {
      courseSlug,
      enrolledAt: Date.now(),
      userName: userName || "Student",
      certificateId: finalCertId,
    };
    return this.performTransaction("course_enrollments", "readwrite", (store) => store.put(enrollment), "save", enrollment);
  }

  async getEnrollments(): Promise<CourseEnrollment[]> {
    await this.init();
    return this.performTransaction("course_enrollments", "readonly", (store) => store.getAll()) as Promise<CourseEnrollment[]>;
  }

  async getEnrollment(courseSlug: string): Promise<CourseEnrollment | undefined> {
    await this.init();
    return this.performTransaction("course_enrollments", "readonly", (store) => store.get(courseSlug)) as Promise<CourseEnrollment | undefined>;
  }

  async isEnrolled(courseSlug: string): Promise<boolean> {
    const enrollment = await this.getEnrollment(courseSlug);
    return Boolean(enrollment);
  }

  async markCourseCompleted(courseSlug: string): Promise<void> {
    await this.init();
    const enrollment = await this.getEnrollment(courseSlug);
    if (enrollment) {
      enrollment.completedAt = Date.now();
      return this.performTransaction("course_enrollments", "readwrite", (store) => store.put(enrollment), "save", enrollment);
    }
  }

  // --- Lesson Progress ---
  async markLessonComplete(courseSlug: string, moduleIndex: number, lessonIndex: number): Promise<void> {
    await this.init();
    const progress: LessonProgress = {
      id: `${courseSlug}_${moduleIndex}_${lessonIndex}`,
      courseSlug,
      moduleIndex,
      lessonIndex,
      completedAt: Date.now(),
    };
    return this.performTransaction("lesson_progress", "readwrite", (store) => store.put(progress), "save", progress);
  }

  async unmarkLessonComplete(courseSlug: string, moduleIndex: number, lessonIndex: number): Promise<void> {
    await this.init();
    const id = `${courseSlug}_${moduleIndex}_${lessonIndex}`;
    return this.performTransaction("lesson_progress", "readwrite", (store) => store.delete(id), "delete", { id });
  }

  async getLessonProgress(courseSlug: string): Promise<LessonProgress[]> {
    await this.init();
    const all = await this.performTransaction("lesson_progress", "readonly", (store) => store.getAll()) as LessonProgress[];
    return all.filter((p) => p.courseSlug === courseSlug);
  }

  async isLessonComplete(courseSlug: string, moduleIndex: number, lessonIndex: number): Promise<boolean> {
    await this.init();
    const id = `${courseSlug}_${moduleIndex}_${lessonIndex}`;
    const result = await this.performTransaction("lesson_progress", "readonly", (store) => store.get(id));
    return Boolean(result);
  }

  async getCourseCompletionStats(courseSlug: string, totalLessons: number): Promise<{ completed: number; total: number; percent: number }> {
    const progress = await this.getLessonProgress(courseSlug);
    const completed = progress.length;
    return {
      completed,
      total: totalLessons,
      percent: totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0,
    };
  }

  private performTransaction(
    storeName: string, 
    mode: IDBTransactionMode, 
    action: (store: IDBObjectStore) => IDBRequest,
    actionType?: 'save' | 'delete',
    payload?: any
  ): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!this.db) await this.init();
        if (!this.db) return reject("DB not initialized");
        
        const transaction = this.db.transaction(storeName, mode);
        const store = transaction.objectStore(storeName);
        const request = action(store);

        request.onsuccess = () => {
          if (mode === "readwrite" && typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("sky-db-update", { 
              detail: { store: storeName, action: actionType, payload } 
            }));
          }
          resolve(request.result);
        };
        request.onerror = () => reject(request.error);

        transaction.onabort = (err) => {
          console.warn("SkyDB: Transaction aborted", err);
          this.db = null; // Reset connection
          reject("Transaction aborted");
        };
      } catch (e) {
        console.error("SkyDB: Transaction failed, re-initializing...", e);
        this.db = null; // Force re-init on next call
        reject(e);
      }
    });
  }
}

export const skyDB = new SkyDB();
