export interface SendInvite {
    status:       number;
    invitationId: string;
    inviteLink:   string;
    inviteToken:  string;
    expiresAt:    Date;
    message:      string;
}
