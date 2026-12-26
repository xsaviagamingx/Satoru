import { MessageFlags } from 'discord.js';
import { buildTicketForm, MENU_ID, ticketTopic } from '../../../utils/ticket/ticketPanel.js';
import { checkRateLimit } from '../../../utils/rateLimiter.js';

export default {
  name: MENU_ID,
  async execute(interaction) {
    const topic = ticketTopic(interaction.values?.[0]);
    const reject = content => interaction.reply({ content, flags: MessageFlags.Ephemeral });
    if (!interaction.inGuild() || !topic || interaction.values.length !== 1) {
      return reject('Please choose one category from the server ticket panel.');
    }
    if (!await checkRateLimit(interaction.user.id + ':create_ticket', 3, 60000)) {
      return reject('Please wait a minute before opening another ticket form.');
    }
    // Respond immediately. The existing createTicket service checks the limit on submit.
    return interaction.showModal(buildTicketForm(topic));
  },
};
