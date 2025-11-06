package com.example.learning_service.repository;

import com.example.learning_service.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    
    Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);
    
    List<Enrollment> findByStudentId(Long studentId);
    
    List<Enrollment> findByStudentIdAndStatus(Long studentId, Enrollment.EnrollmentStatus status);
    
    List<Enrollment> findByCourseId(Long courseId);
    
    List<Enrollment> findByCourseIdAndStatus(Long courseId, Enrollment.EnrollmentStatus status);
    
    long countByCourseId(Long courseId);
    
    long countByCourseIdAndStatus(Long courseId, Enrollment.EnrollmentStatus status);
    
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
}
