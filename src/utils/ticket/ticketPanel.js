import { fileURLToPath } from 'node:url';
import {
  ActionRowBuilder, AttachmentBuilder, ContainerBuilder, LabelBuilder,
  MediaGalleryBuilder, MessageFlags, ModalBuilder, SeparatorBuilder,
  StringSelectMenuBuilder, TextDisplayBuilder, TextInputBuilder, TextInputStyle,
} from 'discord.js';

export const MENU_ID = 'sv_ticket_category';
export const DEFAULT_INTRO = 'Choose a category below to open a private ticket with our team.';
export const DEFAULT_PLACEHOLDER = 'Choose a category…';
const banner = 'Saviora-Vault-Tickets.png';
const bannerPath = fileURLToPath(new URL(banner, import.meta.url));

// Shared by the public menu, the private form and the ticket service.
const topics = [
  {
    id: 'purchase', emoji: '🛒', label: 'Purchases',
    description: 'Orders, prices and supplier access',
    help: 'Tell us which product, plan or supplier you’re interested in.',
    question: 'What would you like to order?',
    example: 'Product or supplier name, plan, quantity and region if relevant',
    welcome: 'Our team will confirm availability, price and delivery here before you pay.',
  },
  {
    id: 'warranty', emoji: '🛡️', label: 'Warranty & Replacement',
    description: 'Help with an existing order',
    help: 'Share your order reference and tell us what went wrong.',
    question: 'Which order do you need help with?',
    example: 'Order reference, purchase date, product and what went wrong',
    welcome: 'We’ll check your order and warranty. Please hide private details in any screenshots.',
  },
  {
    id: 'support', emoji: '💬', label: 'General Support',
    description: 'Questions and other requests',
    help: 'Ask about availability, payment options or anything else.',
    question: 'How can we help?',
    example: 'Include the product name if relevant and describe your question.',
    welcome: 'Our support team will reply here. Please keep any follow-up questions in this ticket.',
  },
];

export const ticketTopic = id => topics.find(topic => topic.id === id);
const display = content => new TextDisplayBuilder().setContent(content);

export function buildTicketPanel(config = {}, previous = null) {
  const select = new StringSelectMenuBuilder()
    .setCustomId(MENU_ID)
    .setPlaceholder(config.ticketMenuPlaceholder || DEFAULT_PLACEHOLDER)
    .setMinValues(1).setMaxValues(1)
    .addOptions(topics.map(({ id, label, emoji, description }) => ({
      label, description, value: id, emoji: { name: emoji },
    })));
  const panel = new ContainerBuilder()
    .setAccentColor(0x00d9ff)
    .addMediaGalleryComponents(new MediaGalleryBuilder().addItems({
      media: { url: 'attachment://' + banner }, description: 'Saviora Vault Tickets',
    }))
    .addTextDisplayComponents(display('## __Tickets__\n## Saviora Vault Support ✦\n' +
      (config.ticketMenuIntro || DEFAULT_INTRO)))
    .addSeparatorComponents(new SeparatorBuilder().setDivider(true))
    .addTextDisplayComponents(...topics.map(t =>
      display('> ' + t.emoji + ' **' + t.label.toUpperCase() + '**\n' + t.help)))
    .addSeparatorComponents(new SeparatorBuilder().setDivider(true))
    .addActionRowComponents(new ActionRowBuilder().addComponents(select))
    .addTextDisplayComponents(display('-# SAVIORA VAULT'));
  return {
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] },
    components: [panel],
    files: [new AttachmentBuilder(bannerPath, { name: banner })],
    // Replace the banner on edits and clear the old button panel's embed during migration.
    ...(previous ? { attachments: [] } : {}),
    ...(previous?.embeds?.length ? { embeds: [] } : {}),
  };
}

export function buildTicketForm(topic) {
  const input = new TextInputBuilder()
    .setCustomId('reason').setStyle(TextInputStyle.Paragraph)
    .setRequired(true).setMaxLength(1000).setPlaceholder(topic.example);
  return new ModalBuilder()
    .setCustomId('create_ticket_modal:' + topic.id)
    .setTitle(topic.label)
    .addLabelComponents(new LabelBuilder().setLabel(topic.question)
      .setDescription('Keep passwords, verification codes and card details out of this form.')
      .setTextInputComponent(input));
}
