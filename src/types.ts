/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Course {
  id?: string;
  courseName: string;
  duration: string;
  fee: number; // monthly fee
  admissionFee: number;
  description: string;
  imageUrl: string;
}

export interface Student {
  rollNumber: string;
  studentName: string;
  fatherName: string;
  cnic: string;
  course: string;
  session: string;
  phone: string;
  email: string;
  status: 'Active' | 'Completed' | 'Suspended';
}

export interface SubjectResult {
  subject: string;
  marks: number;
  totalMarks: number;
  grade: string;
}

export interface Result {
  id?: string;
  rollNumber: string;
  studentName?: string; // Derived from Student
  fatherName?: string;  // Derived from Student
  course?: string;      // Derived from Student
  session?: string;     // Derived from Student
  subjects: SubjectResult[];
  remarks: string;
}

export interface FeeStructureItem {
  id?: string;
  course: string;
  admissionFee: number;
  monthlyFee: number;
  duration: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  title: string;
}

export interface Testimonial {
  id: string;
  name: string;
  course: string;
  text: string;
  rating: number;
}

export interface ContactInfo {
  email: string;
  whatsapp: string;
  phone: string;
  address: string;
  facebookUrl?: string;
  youtubeUrl?: string;
}

export interface HomepageSliderItem {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
}

export interface DatabaseBackup {
  backupDate: string;
  dataSize: number;
}
