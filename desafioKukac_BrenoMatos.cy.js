// cypress/e2e/kanban.cy.js

describe('Kanban Board - Testes End-to-End', () => {
  beforeEach(() => {
    // Visita a página antes de cada teste
    cy.visit('https://kanban-dusky-five.vercel.app/');
  });

  context('Funcionalidades Principais da Coluna', () => {
    it('Deve criar uma nova coluna com sucesso', () => {
      const columnName = 'A Fazer';
      cy.createColumn(columnName);

      // Verifica se a coluna foi criada com o titulo correto
      cy.get('.column').should('be.visible').and('contain.text', columnName);
    });

    it('Deve ser capaz de criar múltiplas colunas', () => {
      cy.createColumn('To Do');
      cy.createColumn('In Progress');
      cy.createColumn('Done');

      cy.get('.column').should('have.length', 3);
      cy.get('.column').eq(0).should('contain.text', 'To Do');
      cy.get('.column').eq(1).should('contain.text', 'In Progress');
      cy.get('.column').eq(2).should('contain.text', 'Done');
    });

    it('Deve deletar uma coluna especifica corretamente', () => {
      // Este teste ira falhar devido ao BUG-001, o que e esperado.
      // O objetivo de um teste e2e e tambem encontrar bugs.
      cy.log('Este teste demonstra o BUG-001 e deve falhar.');

      cy.createColumn('Coluna para deletar');
      cy.createColumn('Coluna para manter');

      cy.get('.column').first().within(() => {
        cy.get('.delete-column-btn').click();
      });

      // Verificacao esperada (que falhara)
      cy.get('.column').should('have.length', 1);
      cy.get('.column').should('contain.text', 'Coluna para manter');
      cy.get('.column').should('not.contain.text', 'Coluna para deletar');
    });
  });

  context('Funcionalidades Principais do Card', () => {
    beforeEach(() => {
      // Garante que existe uma coluna para os testes de card
      cy.createColumn('Backlog');
    });

    it('Deve criar um novo card em uma coluna', () => {
      const cardTitle = 'Analisar requisitos do projeto';
      cy.createCard('Backlog', cardTitle);

      // Verifica se o card foi criado dentro da coluna correta
      cy.get('.column').contains('Backlog').parent().parent().within(() => {
        cy.get('.card').should('be.visible').and('contain.text', cardTitle);
      });
    });

    it('Deve atualizar o contador de cards ao adicionar um novo card', () => {
      cy.get('.column').contains('Backlog').parent().parent().within(() => {
        // Verifica o estado inicial do contador
        cy.get('.card-count').should('contain.text', '0');
      });

      cy.createCard('Backlog', 'Primeira tarefa');
      
      cy.get('.column').contains('Backlog').parent().parent().within(() => {
        // Verifica se o contador foi atualizado
        cy.get('.card-count').should('contain.text', '1');
      });
    });

    it('Deve mover um card entre colunas (Drag and Drop)', () => {
      const cardTitle = 'Tarefa a ser movida';
      cy.createColumn('Em Andamento');
      cy.createCard('Backlog', cardTitle);

      // Localiza o card e a coluna de destino
      const dataTransfer = new DataTransfer();
      cy.get('.card').contains(cardTitle).trigger('dragstart', { dataTransfer });
      cy.get('.column').contains('Em Andamento').parent().parent().trigger('drop', { dataTransfer });
      cy.get('.card').contains(cardTitle).trigger('dragend');

      // Verifica se o card esta na nova coluna
      cy.get('.column').contains('Em Andamento').parent().parent().within(() => {
        cy.get('.card').should('contain.text', cardTitle);
      });

      // Verifica se o card nao esta mais na coluna original
      cy.get('.column').contains('Backlog').parent().parent().within(() => {
        cy.get('.card').should('not.exist');
      });
    });
    
    it('Deve verificar se o contador de cards NAO atualiza ao mover (demonstra o BUG-003)', () => {
        cy.log('Este teste demonstra o BUG-003.');
        cy.createColumn('Feito');
        cy.createCard('Backlog', 'Mover esta tarefa');

        // Contadores antes de mover
        cy.get('.column').contains('Backlog').parent().parent().find('.card-count').should('contain.text', '1');
        cy.get('.column').contains('Feito').parent().parent().find('.card-count').should('contain.text', '0');

        // Move o card
        const dataTransfer = new DataTransfer();
        cy.get('.card').contains('Mover esta tarefa').trigger('dragstart', { dataTransfer });
        cy.get('.column').contains('Feito').parent().parent().trigger('drop', { dataTransfer });

        // Contadores depois de mover (verificacao do bug)
        cy.get('.column').contains('Backlog').parent().parent().find('.card-count').should('contain.text', '1');
        cy.get('.column').contains('Feito').parent().parent().find('.card-count').should('contain.text', '0');
    });

  });
});