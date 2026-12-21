package com.jobportal.service;

import com.jobportal.entity.EmailMessage;
import com.jobportal.repository.EmailMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MailCollectionService {

    @Autowired
    private EmailMessageRepository emailMessageRepository;

    public List<EmailMessage> getEmailsForUser(Long userId, String filter) {
        if ("job-related".equalsIgnoreCase(filter)) {
            return emailMessageRepository.findByUserIdAndIsJobRelatedOrderByReceivedAtDesc(userId, true);
        }
        return emailMessageRepository.findByUserIdOrderByReceivedAtDesc(userId);
    }
    
    public EmailMessage markAsRead(Long emailId, Long userId) {
        return emailMessageRepository.findById(emailId).filter(email -> userId.equals(email.getUserId())).map(email -> {
            email.setRead(true);
            return emailMessageRepository.save(email);
        }).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND));
    }
}
